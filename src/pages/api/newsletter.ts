import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import {
  isValidEmail,
  normalizeInterests,
  sendConfirmationEmail,
  signToken,
} from '@/lib/newsletter';

export const prerender = false;

// Basic abuse guard: at most five confirmation emails per address and IP
// per hour within a Worker isolate. Cloudflare rate limiting in front of
// this endpoint remains the stronger control.
const recentRequests = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  if (recentRequests.size > 1000) {
    for (const [k, v] of recentRequests) {
      if (v.every((t) => now - t >= 60 * 60 * 1000)) recentRequests.delete(k);
    }
  }
  const hits = (recentRequests.get(key) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  if (hits.length >= 5) {
    recentRequests.set(key, hits);
    return true;
  }
  hits.push(now);
  recentRequests.set(key, hits);
  return false;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function page(title: string, message: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Axion Ventures</title></head><body style="font-family:system-ui,sans-serif;background:#f4f4f0;color:#111315;max-width:38rem;margin:12vh auto;padding:0 1.5rem;line-height:1.6"><p style="font-family:monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#b82807">Axion Ventures</p><h1 style="font-weight:700;letter-spacing:-0.02em">${title}</h1><p>${message}</p><p><a href="/newsletter" style="color:#1a4bff">About the mailing list</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

export const POST: APIRoute = async ({ request, url }) => {
  const contentType = request.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  let email = '';
  let interests: unknown[] = [];
  let source = 'website';
  let honeypot = '';

  try {
    if (isJson) {
      const payload = (await request.json()) as Record<string, unknown>;
      email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
      interests = Array.isArray(payload.interests) ? payload.interests : [];
      source = typeof payload.source === 'string' ? payload.source.slice(0, 60) : source;
      honeypot = typeof payload.website === 'string' ? payload.website : '';
    } else {
      const form = await request.formData();
      email = String(form.get('email') ?? '').trim().toLowerCase();
      interests = form.getAll('interests').map(String);
      source = String(form.get('source') ?? source).slice(0, 60);
      honeypot = String(form.get('website') ?? '');
    }
  } catch {
    return isJson
      ? json({ ok: false, message: 'The form could not be read. Please try again.' }, 400)
      : page('Something went wrong', 'The form could not be read. Please try again.', 400);
  }

  const thanks = () =>
    isJson
      ? json({
          ok: true,
          message:
            'Almost done. We have emailed you a confirmation link. Click it and you are on the list.',
        })
      : new Response(null, {
          status: 303,
          headers: { Location: '/newsletter/check-your-email' },
        });

  if (honeypot) return thanks();

  if (!isValidEmail(email)) {
    return isJson
      ? json({ ok: false, message: 'Enter a valid email address.' }, 400)
      : page('Check your email address', 'That email address does not look right. Go back and try again.', 400);
  }

  if (!env.RESEND_API_KEY) {
    console.error('Newsletter endpoint is not configured: RESEND_API_KEY missing.');
    const message =
      'Subscriptions are unavailable right now. Please email hello@axionventures.com.au and we will add you.';
    return isJson ? json({ ok: false, message }, 503) : page('Subscriptions unavailable', message, 503);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (rateLimited(`${ip}:${email}`)) return thanks();

  const token = {
    purpose: 'confirm' as const,
    email,
    interests: normalizeInterests(interests),
    source: source || 'website',
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const signed = await signToken(token, env.RESEND_API_KEY);
  const confirmUrl = new URL(
    `/newsletter/confirm?token=${encodeURIComponent(signed)}`,
    url.origin,
  ).toString();

  const sent = await sendConfirmationEmail(env, token, confirmUrl);
  if (!sent) {
    const message =
      'We could not send the confirmation email. Please try again, or email hello@axionventures.com.au.';
    return isJson ? json({ ok: false, message }, 502) : page('Email not sent', message, 502);
  }

  return thanks();
};

export const GET: APIRoute = () =>
  json({ ok: false, message: 'Use POST to subscribe.' }, 405);
