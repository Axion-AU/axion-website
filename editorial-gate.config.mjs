export default {
  profile: 'axion-studio',
  siteName: 'Axion Ventures',
  siteUrl: 'https://axionventures.com.au',
  currencyPrefix: 'A$',
  sourceGlobs: ['src/pages', 'src/data', 'src/content', 'src/components', 'src/layouts'],
  publicCopyFiles: [
    'src/lib/adm-disclosure-check.ts',
    'src/lib/forecourt-receipt-check.html',
    'src/lib/intake/schema.ts',
    'src/lib/intake/handler.ts',
    'src/lib/newsletter.ts',
  ],
  snapshotDir: 'public/writing',
  snapshotUrlPrefix: 'writing/tradie-redesign-snapshots/',
  llmsTxtPath: 'public/llms.txt',
  distDir: 'dist/client',
  astroConfigPath: 'astro.config.mjs',
  headersFile: '_headers',
  requiredRedirects: [
    {
      from: '/writing/blind-ai-prompting-vs-software-engineering-ten-site-redesign',
      to: '/writing/what-makes-an-effective-small-business-website',
      status: 301,
    },
  ],
  requiredHeadersSnippets: [
    '/writing/tradie-redesign-snapshots/*',
    'X-Robots-Tag: noindex, nofollow',
  ],
  additionalHtml: {
    'newsletter/confirm.html': '.astro/editorial-ssr/newsletter/confirm.html',
    // Homepage is SSR for live latest-writing; captured HTML keeps its
    // internal links and copy inside the built-site gate.
    'index.html': '.astro/editorial-ssr/index.html',
  },
  // SSR routes with no dist file (EmDash live content + merged sitemap).
  // Internal links to these are verified against the live/staging site by
  // scripts/emdash-verify.mjs, not against dist.
  dynamicRoutePrefixes: ['/writing', '/policies', '/rss.xml', '/sitemap.xml', '/sitemap-index.xml'],
  authorModel: 'gemini-4-neon,openai/gpt-6',
  reviewerBackend: 'opencode',
  reviewerModel: 'opencode-go/claude-haiku-5-5',
  allowlist: [
    'analyze.py',
    'Contributor License Agreement',
    // Proper US title in external dataset citation if needed
  ],
  commercialRegistry: [
    { id: 'slopcheck-free', name: 'SlopCheck Free', price: 'A$0', gst: 'n/a' },
    { id: 'slopcheck-report', name: 'SlopCheck Full-Tree Report', price: 'A$79', gst: 'incl. GST', turnaround: '30–90 minutes' },
    { id: 'quote-review', name: 'Quote Review', price: 'A$390', gst: 'ex GST', turnaround: '2 working days' },
    { id: 'second-opinion', name: 'Engineering Second Opinion', price: 'A$690', gst: 'ex GST', turnaround: '3 working days' },
    { id: 'platform-discovery', name: 'Platform Discovery', price: 'A$4,900', gst: 'ex GST', turnaround: '2 weeks' },
    { id: 'prototype-rescue', name: 'AI Prototype Rescue Sprint', price: 'A$2,490', gst: 'ex GST', turnaround: '5 working days' },
    { id: 'launch-readiness', name: 'Axion Assure Launch-Readiness Pass', price: 'A$990', gst: 'ex GST', turnaround: '3 working days' },
    { id: 'tender-check', name: 'Tender and Grant Claim Check', price: 'A$490', gst: 'ex GST', turnaround: '3 working days' },
    { id: 'adm-pack', name: 'Technical ADM Inventory Pack', price: 'A$149', gst: 'ex GST', turnaround: '2 working days' },
    { id: 'forecourt-setup', name: 'Forecourt Receipt Check Setup', price: 'A$99', gst: 'ex GST' },
    { id: 'transport-suburb', name: 'Transport Suburb or Site Brief', price: 'A$79', gst: 'ex GST', turnaround: '2 working days' },
    { id: 'transport-lga', name: 'Transport LGA Data Pack', price: 'A$490', gst: 'ex GST', turnaround: '3 working days' },
    { id: 'bundlebound-setup', name: 'Bundlebound CI Setup', price: 'A$990', gst: 'ex GST' },
    { id: 'bundlebound-support', name: 'Bundlebound Priority Support', price: 'A$49/month', gst: 'ex GST' },
    { id: 'quarantine-support', name: 'QuarantineCheck Support', price: 'A$29/month', gst: 'ex GST' },
  ],
};
