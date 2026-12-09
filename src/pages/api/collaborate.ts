import type { APIRoute } from 'astro';
import { handleContactPayload } from './contact';

export const prerender = false;

// Preserve PR #14 / legacy collaboration endpoint compatibility.
export const POST: APIRoute = async ({ request }) => {
  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  const expertise = typeof payload?.expertise === 'string' ? payload.expertise.trim() : '';
  const bodyMessage = typeof payload?.message === 'string' ? payload.message.trim() : '';
  const message = [expertise, bodyMessage].filter(Boolean).join('\n\n');

  return handleContactPayload(
    {
      name: payload?.name,
      email: payload?.email,
      topic: 'partnership',
      organisation: payload?.organisation,
      message,
      website: payload?.website,
    },
    true,
  );
};
