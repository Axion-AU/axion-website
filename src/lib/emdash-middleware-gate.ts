/**
 * Gate in front of EmDash's request middleware (T-136).
 *
 * Anonymous public pages and the site's own /api routes do not need the EmDash
 * runtime: they read published D1 rows directly (src/lib/emdash-direct.ts).
 * EmDash's middleware still runs for admin/MCP, preview tokens, edit-mode
 * cookies, signed-in editors and its image endpoint.
 *
 * The gate is wired through a Vite alias for `emdash/middleware` in
 * astro.config.mjs; the real module is imported by its package path because
 * the alias would otherwise resolve this file again.
 */
import * as realModule from '../../node_modules/emdash/dist/astro/middleware.mjs';
import { EMDASH_MCP_PATH, handleMcpFastPath } from './emdash-mcp-fast-path.ts';

type Handler = (context: any, next: () => Promise<Response>) => Promise<Response> | Response;

const realOnRequest: Handler =
  (realModule as { onRequest?: Handler; default?: Handler }).onRequest ??
  ((realModule as { default?: Handler }).default as Handler);

const BYPASS_FLAG = '__axionBypassEmDash';

function shouldBypass(context: any): boolean {
  const { pathname } = context.url;
  if (pathname === '/_emdash' || pathname.startsWith('/_emdash/')) return false;
  if (pathname === '/_image' || pathname.startsWith('/_image/')) return false;

  const cookieHeader: string = context.request.headers.get('cookie') ?? '';
  if (/(?:^|;\s*)(?:__Host-)?(?:astro-session|emdash-edit-mode)=/.test(cookieHeader)) return false;
  if (context.url.searchParams.has('_preview')) return false;
  if (context.request.headers.has('authorization')) return false;

  const method = String(context.request.method).toUpperCase();
  if (method === 'GET' || method === 'HEAD') return true;
  return pathname === '/api' || pathname.startsWith('/api/');
}

function applyPublicBaseline(response: Response): Response {
  const set = (headers: Headers) => {
    if (headers.get('X-Content-Type-Options')?.trim().toLowerCase() !== 'nosniff') {
      headers.set('X-Content-Type-Options', 'nosniff');
    }
    if (!headers.has('Referrer-Policy')) {
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
    if (!headers.has('Permissions-Policy')) {
      headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    }
    if (!headers.has('Content-Security-Policy') && !headers.has('X-Frame-Options')) {
      headers.set('X-Frame-Options', 'SAMEORIGIN');
    }
  };
  try {
    set(response.headers);
    return response;
  } catch {
    const copy = new Response(response.body, response);
    set(copy.headers);
    return copy;
  }
}

async function tryMcpReadFastPath(context: any): Promise<Response | null> {
  try {
    const workers = await import('cloudflare:workers');
    const db = (workers.env as unknown as { DB?: D1Database }).DB;
    if (!db) return null;
    const waitUntil = (workers as { waitUntil?: (task: Promise<unknown>) => void }).waitUntil;
    const schedule =
      typeof waitUntil === 'function' ? (task: Promise<unknown>) => waitUntil.call(workers, task) : undefined;
    return await handleMcpFastPath(context.request, db, { schedule });
  } catch (error) {
    console.error('[emdash-middleware-gate] MCP fast path unavailable:', error);
    return null;
  }
}

export const onRequest: Handler = async (context, next) => {
  // AX-15: answer the read-only MCP polling calls (initialize,
  // notifications/initialized, content_list) straight from D1 instead of
  // booting EmDash's runtime and registering all MCP tools per request.
  if (context.url.pathname === EMDASH_MCP_PATH && context.request.method === 'POST') {
    const fast = await tryMcpReadFastPath(context);
    if (fast) return fast;
  }
  if (!shouldBypass(context)) return realOnRequest(context, next);
  (context.locals as Record<string, unknown>)[BYPASS_FLAG] = true;
  return applyPublicBaseline(await next());
};

export default onRequest;
