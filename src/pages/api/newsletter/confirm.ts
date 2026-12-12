import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { saveSubscriber, verifyToken } from '@/lib/newsletter';

export const prerender = false;

// Confirmation is a POST from the /newsletter/confirm page, not a bare
// link click, so email security scanners that pre-fetch links cannot
// subscribe someone by accident.
export const POST: APIRoute = async ({ request }) => {
  let token = '';
  try {
    const form = await request.formData();
    token = String(form.get('token') ?? '');
  } catch {
    token = '';
  }

  if (!env.RESEND_API_KEY) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/newsletter/problem' },
    });
  }

  const verified = await verifyToken(token, 'confirm', env.RESEND_API_KEY);
  if (!verified) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/newsletter/link-expired' },
    });
  }

  const saved = await saveSubscriber(env, verified);
  return new Response(null, {
    status: 303,
    headers: { Location: saved ? '/newsletter/confirmed' : '/newsletter/problem' },
  });
};
