import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getTopicLabel, isValidTopic } from '@/data/contact';

export const prerender = false;

type Payload = Record<string, unknown>;

const MAX = {
  name: 100,
  email: 254,
  organisation: 120,
  message: 5000,
};

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function html(message: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enquiry | Axion Ventures</title></head><body style="font-family:system-ui,sans-serif;background:#f4f4f0;color:#111315;max-width:38rem;margin:12vh auto;padding:0 1.5rem;line-height:1.6"><p style="font-family:monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#b82807">Axion Ventures</p><h1 style="font-weight:700;letter-spacing:-0.02em">The message was not sent.</h1><p>${message}</p><p><a href="/contact" style="color:#1a4bff">Return to the contact page</a></p></body></html>`,
    {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    },
  );
}

export async function handleContactPayload(
  payload: Payload,
  isJson: boolean,
): Promise<Response> {
  const name = asString(payload.name).slice(0, MAX.name);
  const email = asString(payload.email).slice(0, MAX.email);
  const organisation = asString(payload.organisation).slice(0, MAX.organisation);
  const rawTopic = asString(payload.topic) || 'general';
  const topic = isValidTopic(rawTopic) ? rawTopic : 'general';
  const topicLabel = getTopicLabel(topic);
  const message = asString(payload.message).slice(0, MAX.message);
  const honeypot = asString(payload.website);

  if (honeypot) {
    return isJson ? json({ ok: true }) : new Response(null, { status: 303, headers: { Location: '/contact/thanks' } });
  }

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (message.length < 10) errors.message = 'Enter a message of at least 10 characters.';

  if (Object.keys(errors).length > 0) {
    if (isJson) {
      return json({ ok: false, message: 'Check the contact fields and try again.', errors }, 400);
    }
    return html('Please go back and complete the required fields.', 400);
  }

  const apiKey = env.RESEND_API_KEY;
  const to = env.FORM_SUBMISSION_EMAIL;
  const fromEmail = env.FORM_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey || !to) {
    console.error('Contact endpoint is not configured: RESEND_API_KEY or FORM_SUBMISSION_EMAIL missing.');
    return isJson
      ? json(
          {
            ok: false,
            message:
              'Contact delivery is currently unavailable. Please email hello@axionventures.com.au instead.',
          },
          503,
        )
      : html('Contact delivery is currently unavailable. Please email hello@axionventures.com.au.', 503);
  }

  const safeName = name.replace(/[\r\n]+/g, ' ');
  const safeEmail = email.replace(/[\r\n]+/g, ' ');
  const safeOrganisation = organisation.replace(/[\r\n]+/g, ' ') || 'Not provided';

  const text = [
    'New enquiry from axionventures.com.au',
    '',
    `Topic: ${topicLabel}`,
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Organisation: ${safeOrganisation}`,
    '',
    'Message:',
    message,
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Axion Ventures contact form <${fromEmail}>`,
        to: [to],
        subject: `Axion Ventures enquiry · ${topicLabel} · ${safeName}`,
        text,
        reply_to: safeEmail,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Resend rejected the enquiry:', response.status, detail);
      return isJson
        ? json(
            {
              ok: false,
              message:
                'The message could not be sent right now. Please try again, or email hello@axionventures.com.au.',
            },
            502,
          )
        : html('The message could not be sent. Please email hello@axionventures.com.au.', 502);
    }
  } catch (error) {
    console.error('Contact delivery failed:', error);
    return isJson
      ? json(
          {
            ok: false,
            message:
              'The message could not be sent right now. Please try again, or email hello@axionventures.com.au.',
          },
          502,
        )
      : html('The message could not be sent. Please email hello@axionventures.com.au.', 502);
  }

  if (isJson) return json({ ok: true, sent: true });
  return new Response(null, { status: 303, headers: { Location: '/contact/thanks' } });
}

export const POST: APIRoute = async ({ request }) => {
  const contentType = request.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  let payload: Payload = {};

  try {
    if (isJson) {
      payload = (await request.json()) as Payload;
    } else {
      const form = await request.formData();
      payload = Object.fromEntries(form.entries());
    }
  } catch {
    return isJson
      ? json({ ok: false, message: 'Malformed request.' }, 400)
      : html('The form could not be read. Please try again.', 400);
  }

  return handleContactPayload(payload, isJson);
};

export const GET: APIRoute = () =>
  json({ ok: false, message: 'Use POST to submit an enquiry.' }, 405);
