// Read-only public inventory, independent of the site's writing/sitemap SQL.
// Use a dedicated EmDash Subscriber PAT (content:read only, no draft access).
// Page-number pagination includes the total; reject a changing or incomplete
// inventory rather than allowing a truncated sitemap to verify itself.
export async function fetchPublishedInventory(base, token, fetcher = fetch) {
  if (!token) throw new Error('A read-only EmDash inventory PAT is required');
  const origin = new URL(base);
  if (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(origin.hostname))) {
    throw new Error('Inventory requires HTTPS or a local test server');
  }
  const paths = [];
  for (const [collection, prefix] of [['writing', '/writing/'], ['policy', '/policies/']]) {
    const seen = new Set();
    let total;
    for (let page = 1; ; page++) {
      const url = new URL('/_emdash/api/content/' + collection, origin);
      url.search = new URLSearchParams({ status: 'published', page: String(page), limit: '25' });
      const res = await fetcher(url, {
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
        redirect: 'error',
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('CMS inventory ' + collection + ' HTTP ' + res.status);
      const envelope = await res.json();
      const data = envelope?.data;
      if (envelope.success !== true || !Array.isArray(data?.items) ||
          !Number.isSafeInteger(data.total) || data.total < 0) {
        throw new Error('Unexpected CMS inventory response for ' + collection);
      }
      if (total === undefined) total = data.total;
      if (data.total !== total) throw new Error('CMS inventory changed during verification: ' + collection);
      for (const entry of data.items) {
        if (entry.status !== 'published' || typeof entry.slug !== 'string' ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) || seen.has(entry.slug)) {
          throw new Error('Invalid, non-public or duplicate CMS inventory entry in ' + collection);
        }
        seen.add(entry.slug);
        paths.push(prefix + entry.slug);
      }
      if (seen.size === total) break;
      if (seen.size > total || data.items.length === 0) {
        throw new Error('Incomplete CMS inventory for ' + collection);
      }
    }
  }
  return paths.sort();
}

export function comparePublishedInventory(expectedPaths, actualPaths) {
  const expected = new Set(expectedPaths);
  const actual = new Set(actualPaths.filter((path) =>
    /^\/(?:writing|policies)\/[^/]+$/.test(path)));
  return {
    missing: [...expected].filter((path) => !actual.has(path)).sort(),
    unexpected: [...actual].filter((path) => !expected.has(path)).sort(),
  };
}
