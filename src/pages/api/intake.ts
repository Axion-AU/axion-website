import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleIntakeRequest, type IntakeEnv } from '@/lib/intake/handler';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return new Response(
      JSON.stringify({ ok: false, message: 'Submit intake payloads as application/json.' }),
      {
        status: 415,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    );
  }
  const rawBody = await request.text();
  const clientIp =
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    '';

  const runtimeEnv = env as unknown as IntakeEnv;
  return handleIntakeRequest(rawBody, runtimeEnv, clientIp);
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, message: 'Use POST to submit an engineering brief.' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
