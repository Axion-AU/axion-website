// Axion mailing list: double opt-in without a database.
//
// Flow: the form posts to /api/newsletter, which emails a signed
// confirmation link. Nothing is stored until the person clicks through
// and confirms, at which point the contact is created in Resend (the
// email service the contact form already uses). Resend holds the
// subscriber list, sends broadcasts and handles unsubscribe links in
// those broadcasts. Confirmation and unsubscribe tokens are HMAC-signed
// with a key derived from the Resend API key, so no extra secret or
// storage binding is needed. Rotating the Resend key invalidates
// outstanding confirmation links (they expire after seven days anyway).

export const INTERESTS = [
  {
    id: 'research',
    label: 'Research and benchmarks',
    description: 'Original studies, open datasets, and reproducible engineering benchmarks.',
  },
  {
    id: 'assurance',
    label: 'Software assurance',
    description: 'Findings from our code quality, citation, test-quarantine, and CI merge-rule tools.',
  },
  {
    id: 'products',
    label: 'New tools and products',
    description: 'Free browser utilities, new software releases and Life at Axion episode updates.',
  },
] as const;

export type InterestId = (typeof INTERESTS)[number]['id'];

const INTEREST_IDS = new Set<string>(INTERESTS.map((interest) => interest.id));

export function normalizeInterests(values: unknown[]): InterestId[] {
  const found = values.filter(
    (value): value is InterestId => typeof value === 'string' && INTEREST_IDS.has(value),
  );
  // No box ticked means "send me the lot", which the form copy states.
  return found.length > 0 ? [...new Set(found)] : INTERESTS.map((interest) => interest.id);
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export type NewsletterToken = {
  purpose: 'confirm' | 'unsubscribe';
  email: string;
  interests: InterestId[];
  source: string;
  expiresAt: number | null;
};

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function signingKey(apiKey: string): Promise<CryptoKey> {
  const material = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`axion-newsletter-v1:${apiKey}`),
  );
  return crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

export async function signToken(token: NewsletterToken, apiKey: string): Promise<string> {
  const payload = base64UrlEncode(new TextEncoder().encode(JSON.stringify(token)));
  const signature = await crypto.subtle.sign(
    'HMAC',
    await signingKey(apiKey),
    new TextEncoder().encode(payload),
  );
  return `${payload}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function verifyToken(
  value: string,
  purpose: NewsletterToken['purpose'],
  apiKey: string,
  now = Date.now(),
): Promise<NewsletterToken | null> {
  const [payload, signature, ...rest] = value.split('.');
  if (!payload || !signature || rest.length > 0) return null;
  let valid = false;
  try {
    valid = await crypto.subtle.verify(
      'HMAC',
      await signingKey(apiKey),
      base64UrlDecode(signature),
      new TextEncoder().encode(payload),
    );
  } catch {
    return null;
  }
  if (!valid) return null;
  try {
    const token = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload))) as NewsletterToken;
    if (token.purpose !== purpose || !isValidEmail(token.email)) return null;
    if (token.expiresAt !== null && token.expiresAt < now) return null;
    token.interests = normalizeInterests(Array.isArray(token.interests) ? token.interests : []);
    token.source = typeof token.source === 'string' ? token.source.slice(0, 60) : 'website';
    return token;
  } catch {
    return null;
  }
}

export type NewsletterEnv = {
  RESEND_API_KEY?: string;
  FORM_FROM_EMAIL?: string;
  NEWSLETTER_FROM_EMAIL?: string;
  RESEND_SEGMENT_RESEARCH?: string;
  RESEND_SEGMENT_ASSURANCE?: string;
  RESEND_SEGMENT_PRODUCTS?: string;
};

export function fromAddress(env: NewsletterEnv): string {
  return env.NEWSLETTER_FROM_EMAIL || env.FORM_FROM_EMAIL || 'onboarding@resend.dev';
}

function segmentIds(env: NewsletterEnv, interests: InterestId[]): { id: string }[] {
  const byInterest: Record<InterestId, string | undefined> = {
    research: env.RESEND_SEGMENT_RESEARCH,
    assurance: env.RESEND_SEGMENT_ASSURANCE,
    products: env.RESEND_SEGMENT_PRODUCTS,
  };
  return interests.flatMap((interest) => {
    const id = byInterest[interest];
    return id ? [{ id }] : [];
  });
}

async function resend(
  env: NewsletterEnv,
  path: string,
  init: RequestInit,
): Promise<Response> {
  return fetch(`https://api.resend.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(10000),
  });
}

export async function sendConfirmationEmail(
  env: NewsletterEnv,
  token: NewsletterToken,
  confirmUrl: string,
): Promise<boolean> {
  const interests = INTERESTS.filter((interest) => token.interests.includes(interest.id))
    .map((interest) => interest.label.toLowerCase())
    .join(', ');
  const text = [
    'Thanks for subscribing to Axion research and product notes.',
    '',
    `You asked for: ${interests}.`,
    '',
    'Confirm your subscription here:',
    confirmUrl,
    '',
    'The link works for seven days. If you did not ask for this, ignore this email and nothing further will happen. We will not add you to the list unless you confirm.',
    '',
    'Axion Ventures, Melbourne, Australia',
    'hello@axionventures.com.au',
  ].join('\n');
  try {
    const response = await resend(env, '/emails', {
      method: 'POST',
      body: JSON.stringify({
        from: `Axion Ventures <${fromAddress(env)}>`,
        to: [token.email],
        subject: 'Confirm your Axion subscription',
        text,
      }),
    });
    if (!response.ok) {
      console.error('Resend rejected confirmation email:', response.status);
    }
    return response.ok;
  } catch (error) {
    console.error('Confirmation email failed:', error);
    return false;
  }
}

// Creates or updates the Resend contact. Properties must be created in
// the Resend dashboard before the API accepts them, so if that call is
// rejected we retry without properties rather than lose the subscriber.
// Interests are also carried by segments once segment IDs are configured.
export async function saveSubscriber(
  env: NewsletterEnv,
  token: NewsletterToken,
): Promise<boolean> {
  const segments = segmentIds(env, token.interests);
  const base = {
    email: token.email,
    unsubscribed: false,
    ...(segments.length > 0 ? { segments } : {}),
  };
  const withProperties = {
    ...base,
    properties: {
      interests: token.interests.join(','),
      source: token.source,
      consent: 'double-opt-in',
      confirmed_at: new Date().toISOString(),
    },
  };
  try {
    let response = await resend(env, '/contacts', {
      method: 'POST',
      body: JSON.stringify(withProperties),
    });
    if (!response.ok) {
      response = await resend(env, '/contacts', {
        method: 'POST',
        body: JSON.stringify(base),
      });
    }
    if (response.ok) return true;
    // Already a contact: update instead, so re-subscribing after an
    // unsubscribe works and interest choices are refreshed.
    const update = await resend(env, `/contacts/${encodeURIComponent(token.email)}`, {
      method: 'PATCH',
      body: JSON.stringify({ unsubscribed: false }),
    });
    if (!update.ok) console.error('Resend contact save failed:', response.status, update.status);
    return update.ok;
  } catch (error) {
    console.error('Resend contact save failed:', error);
    return false;
  }
}

export async function unsubscribeContact(
  env: NewsletterEnv,
  email: string,
): Promise<boolean> {
  try {
    const response = await resend(env, `/contacts/${encodeURIComponent(email)}`, {
      method: 'PATCH',
      body: JSON.stringify({ unsubscribed: true }),
    });
    return response.ok;
  } catch (error) {
    console.error('Resend unsubscribe failed:', error);
    return false;
  }
}
