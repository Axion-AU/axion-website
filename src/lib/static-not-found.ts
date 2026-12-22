// Serve the already-built 404 HTML instead of rendering BaseLayout again.
// A missing slug is not a CMS outage; callers only reach here after a
// successful lookup. Never cache a miss: a new article may claim this slug.
interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

const fallback = '<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page not found | Axion Ventures</title></head><body><h1>404: Page not found.</h1><p><a href="/">Home</a> · <a href="/writing">Writing</a></p></body></html>';

export async function staticNotFound(url: URL, assets?: AssetFetcher): Promise<Response> {
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex',
    'X-Content-Type-Options': 'nosniff',
  });
  try {
    if (!assets) {
      const { env } = await import('cloudflare:workers');
      assets = (env as unknown as { ASSETS?: AssetFetcher }).ASSETS;
    }
    if (assets) {
      // The asset binding bypasses the Worker routing rules.
      const asset = await assets.fetch(new Request(new URL('/404', url.origin)));
      if ((asset.ok || asset.status === 404) && asset.headers.get('content-type')?.includes('text/html')) {
        const copied = new Headers(asset.headers);
        for (const [key, value] of headers) copied.set(key, value);
        copied.delete('content-length');
        return new Response(asset.body, { status: 404, headers: copied });
      }
    }
  } catch {
    // Local development or asset service failure: still return a cheap 404.
  }
  return new Response(fallback, { status: 404, headers });
}
