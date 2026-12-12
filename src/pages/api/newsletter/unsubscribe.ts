import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { unsubscribeContact, verifyToken } from '@/lib/newsletter';

export const prerender = false;

// Resend broadcasts carry their own unsubscribe link. This endpoint is
// for links we sign ourselves, for example in a welcome email. POST
// only, so link scanners cannot unsubscribe someone.
export const POST: APIRoute = async ({ request }) => {
  let token = '';
  try {
    const form = await request.formData();
    token = String(form.get('token') ?? '');
  } catch {
    token = '';
  }

  if (!env.RESEND_API_KEY) {
    return new Response(null, { status: 303, headers: { Location: '/newsletter/problem' } });
  }

  const verified = await verifyToken(token, 'unsubscribe', env.RESEND_API_KEY);
  if (!verified) {
    return new Response(null, { status: 303, headers: { Location: '/newsletter/link-expired' } });
  }

  const done = await unsubscribeContact(env, verified.email);
  return new Response(null, {
    status: 303,
    headers: { Location: done ? '/newsletter/unsubscribed' : '/newsletter/problem' },
  });
};
