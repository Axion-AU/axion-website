import { syncIntakeToAttio, type AttioSyncResult } from '../attio.ts';
import { buildInternalBrief, validateIntakePayload } from './schema.ts';

const MAX_BODY_BYTES = 16_384;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_PER_IP = 15;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isRateLimited(ip: string, now = Date.now()): boolean {
  if (!ip) return false;
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_PER_IP;
}

export interface IntakeEnv {
  RESEND_API_KEY?: string;
  FORM_SUBMISSION_EMAIL?: string;
  FORM_FROM_EMAIL?: string;
  ATTIO_API_KEY?: string;
  BOOKING_URL?: string;
}

export async function handleIntakeRequest(
  rawBody: string,
  runtimeEnv: IntakeEnv,
  clientIp = '',
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (rawBody.length > MAX_BODY_BYTES) {
    return json({ ok: false, message: 'Submission exceeds size limit.' }, 413);
  }

  if (isRateLimited(clientIp)) {
    return json(
      {
        ok: false,
        message: 'Too many requests in a short window. Please wait a moment or email hello@axionventures.com.au.',
      },
      429,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, message: 'Malformed JSON payload.' }, 400);
  }

  const validation = validateIntakePayload(parsed);
  if (!validation.ok) {
    return json(
      {
        ok: false,
        message: validation.message,
        errors: validation.errors,
      },
      400,
    );
  }

  if (validation.honeypot || !validation.data) {
    return json({
      ok: true,
      referenceId: 'AX-RECEIVED',
      nextSteps: {
        responseWindow: 'Within two business days',
        bookingUrl: null,
      },
    });
  }

  const intake = validation.data;
  const brief = buildInternalBrief(intake);

  const apiKey = runtimeEnv.RESEND_API_KEY;
  const to = runtimeEnv.FORM_SUBMISSION_EMAIL;
  const fromEmail = runtimeEnv.FORM_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey || !to) {
    console.error('Intake endpoint missing RESEND_API_KEY or FORM_SUBMISSION_EMAIL.');
    return json(
      {
        ok: false,
        message:
          'Enquiry delivery is currently unavailable. Please email hello@axionventures.com.au directly.',
      },
      503,
    );
  }

  // Attempt CRM sync first (non-fatal) so email notification carries CRM sync status.
  const attioResult: AttioSyncResult = await syncIntakeToAttio(
    intake,
    brief,
    runtimeEnv.ATTIO_API_KEY,
    fetchImpl,
  );

  const crmLine = attioResult.synced
    ? `CRM sync: Attio synced (person=${attioResult.personId ?? 'ok'}${attioResult.companyId ? `, company=${attioResult.companyId}` : ''}${attioResult.dealId ? `, deal=${attioResult.dealId}` : ''})`
    : `CRM sync: ${attioResult.configured ? `degraded (${attioResult.reason ?? 'unknown error'})` : 'not configured (graceful fallback)'}`;

  const emailBody = `${brief.summaryText}\n${crmLine}\n`;

  try {
    const mailRes = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Axion Ventures intake <${fromEmail}>`,
        to: [to],
        subject: brief.subjectLine,
        text: emailBody,
        reply_to: intake.contact.email,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!mailRes.ok) {
      const detail = await mailRes.text().catch(() => '');
      console.error('Resend rejected intake brief:', mailRes.status, detail);
      return json(
        {
          ok: false,
          message:
            'We could not deliver your brief right now. Please try again or email hello@axionventures.com.au.',
        },
        502,
      );
    }
  } catch (error) {
    console.error('Intake email delivery failed:', error);
    return json(
      {
        ok: false,
        message:
          'We could not deliver your brief right now. Please try again or email hello@axionventures.com.au.',
      },
      502,
    );
  }

  const rawBookingUrl = typeof runtimeEnv.BOOKING_URL === 'string' ? runtimeEnv.BOOKING_URL.trim() : '';
  const bookingUrl = /^https?:\/\//i.test(rawBookingUrl) ? rawBookingUrl : null;

  // Never expose internal qualification scores, CRM classification, or Attio IDs to the client.
  return json({
    ok: true,
    referenceId: brief.referenceId,
    nextSteps: {
      responseWindow: 'Within two business days',
      bookingUrl,
    },
  });
}
