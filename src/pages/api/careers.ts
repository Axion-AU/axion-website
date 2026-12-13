import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { formatCareersEoiEmail, validateCareersEoi } from '@/lib/careers-eoi';

export const prerender = false;

type Payload = Record<string, unknown>;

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

function html(title: string, message: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Axion Ventures</title></head><body style="font-family:system-ui,sans-serif;background:#f4f4f0;color:#111315;max-width:38rem;margin:12vh auto;padding:0 1.5rem;line-height:1.6"><p style="font-family:monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#b82807">Axion Ventures</p><h1 style="font-weight:700;letter-spacing:-0.02em">${title}</h1><p>${message}</p><p><a href="/careers#expressions-of-interest" style="color:#1a4bff">Return to the careers page</a></p></body></html>`,
    {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    },
  );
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
      payload = {
        ...Object.fromEntries(form.entries()),
        expertise: form.getAll('expertise').map(String),
      };
    }
  } catch {
    return isJson
      ? json({ ok: false, message: 'The submission could not be read. Please try again.' }, 400)
      : html('Submission not sent', 'The form could not be read. Please go back and try again.', 400);
  }

  const result = validateCareersEoi(payload);

  if (result.ok && result.honeypot) {
    return isJson
      ? json({ ok: true, sent: true })
      : new Response(null, {
          status: 303,
          headers: { Location: '/careers?submitted=1#expressions-of-interest' },
        });
  }

  if (!result.ok) {
    if (isJson) {
      return json(
        {
          ok: false,
          message: 'Please check the highlighted fields and try again.',
          errors: result.errors,
        },
        400,
      );
    }
    const firstError = Object.values(result.errors)[0] ?? 'Please complete all required fields.';
    return html('Check your expression of interest', firstError, 400);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (rateLimited(`${ip}:${result.data.email}`)) {
    return isJson
      ? json({
          ok: false,
          message:
            'Too many submissions from this address in the past hour. Please wait or email hello@axionventures.com.au.',
        }, 429)
      : html(
          'Please wait before sending again',
          'Too many submissions were received in the past hour. You can email hello@axionventures.com.au instead.',
          429,
        );
  }

  const apiKey = env.RESEND_API_KEY;
  const to = env.FORM_SUBMISSION_EMAIL;
  const fromEmail = env.FORM_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey || !to) {
    console.error('Careers EOI endpoint is not configured: RESEND_API_KEY or FORM_SUBMISSION_EMAIL missing.');
    const msg =
      'Careers form delivery is currently unavailable. Please email hello@axionventures.com.au instead.';
    return isJson ? json({ ok: false, message: msg }, 503) : html('Delivery unavailable', msg, 503);
  }

  const emailMessage = formatCareersEoiEmail(result.data, new Date().toISOString());

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Axion Ventures careers form <${fromEmail}>`,
        to: [to],
        subject: emailMessage.subject,
        text: emailMessage.text,
        reply_to: emailMessage.replyTo,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Resend rejected the careers EOI:', response.status, detail);
      const msg =
        'Your expression of interest could not be sent right now. Please try again, or email hello@axionventures.com.au.';
      return isJson ? json({ ok: false, message: msg }, 502) : html('Submission not sent', msg, 502);
    }
  } catch (error) {
    console.error('Careers EOI delivery failed:', error);
    const msg =
      'Your expression of interest could not be sent right now. Please try again, or email hello@axionventures.com.au.';
    return isJson ? json({ ok: false, message: msg }, 502) : html('Submission not sent', msg, 502);
  }

  if (isJson) return json({ ok: true, sent: true });
  return new Response(null, {
    status: 303,
    headers: { Location: '/careers?submitted=1#expressions-of-interest' },
  });
};

export const GET: APIRoute = () =>
  json({ ok: false, message: 'Use POST to submit an expression of interest.' }, 405);
