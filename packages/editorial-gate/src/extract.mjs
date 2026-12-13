const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201D',
  ldquo: '\u201C',
  mdash: '\u2014',
  ndash: '\u2013',
  hellip: '\u2026',
  copy: '\u00A9',
  middot: '\u00B7',
  rarr: '\u2192',
  nearr: '\u2197',
};

/**
 * Decode common HTML entities into plain UTF-8 text.
 * @param {string} input
 * @returns {string}
 */
export function decodeHtmlEntities(input) {
  return String(input ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, entity) => {
    const lower = entity.toLowerCase();
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    if (lower.startsWith('#')) {
      const code = Number.parseInt(lower.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    return NAMED_ENTITIES[lower] ?? full;
  });
}

/**
 * Strip HTML tags and collapse whitespace.
 * @param {string} html
 * @returns {string}
 */
export function htmlToText(html) {
  let cleaned = String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ');

  // Remove decorative / honeypot subtrees marked aria-hidden="true" or Astro dev/hidden wrappers.
  for (let i = 0; i < 3; i += 1) {
    cleaned = cleaned.replace(
      /<(div|span|p|section|aside|label|ul|ol|li)\b[^>]*\baria-hidden=["']true["'][^>]*>[\s\S]*?<\/\1>/gi,
      ' ',
    );
  }

  return decodeHtmlEntities(
    cleaned
      .replace(
        /<\/?(?:span|a|strong|em|b|i|u|s|code|kbd|small|sub|sup|mark|abbr|time|label|slot)\b[^>]*>/gi,
        '',
      )
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract structured page details from built HTML.
 * @param {string} rawHtml
 * @param {string} route
 */
export function extractBuiltHtml(rawHtml, route = '/') {
  const html = String(rawHtml ?? '');
  const isRedirect = /<meta[^>]+http-equiv=["']?refresh["']?/i.test(html);

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : '';

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = descMatch ? decodeHtmlEntities(descMatch[1]).replace(/\s+/g, ' ').trim() : '';

  const robotsMatch =
    html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']robots["']/i);
  const robots = robotsMatch ? decodeHtmlEntities(robotsMatch[1]).trim() : '';

  const canonicalMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

  const docWithoutSrcdoc = html.replace(/\bsrcdoc="[^"]*"|\bsrcdoc='[^']*'/gi, '');

  const h1Texts = [];
  for (const m of docWithoutSrcdoc.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)) {
    h1Texts.push(htmlToText(m[1]));
  }

  const jsonLdBlocks = [];
  const jsonLdErrors = [];
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      jsonLdBlocks.push(JSON.parse(m[1]));
    } catch (err) {
      jsonLdErrors.push(err.message);
    }
  }

  const images = [];
  for (const m of docWithoutSrcdoc.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = m[1];
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    const hasAlt = /(?:^|\s)alt(?:=["'][^"']*["']|\s|$)/i.test(attrs);
    images.push({ src: srcMatch ? srcMatch[1] : '', hasAlt });
  }

  const links = [];
  for (const m of docWithoutSrcdoc.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    links.push(m[1]);
  }

  const mainMatch = docWithoutSrcdoc.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const bodyMatch = docWithoutSrcdoc.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const mainHtml = mainMatch ? mainMatch[1] : bodyMatch ? bodyMatch[1] : docWithoutSrcdoc;

  // Identify FAQ items from JSON-LD and visible <details> elements
  const faqSchemaQuestions = new Set();
  for (const block of jsonLdBlocks) {
    if (block && block['@type'] === 'FAQPage' && Array.isArray(block.mainEntity)) {
      for (const q of block.mainEntity) {
        if (q?.name) faqSchemaQuestions.add(decodeHtmlEntities(String(q.name)).trim().toLowerCase());
      }
    }
  }

  const faqItems = [];
  let nonFaqHtml = mainHtml;

  // Strip FAQ <details> blocks matching FAQ sections or FAQPage schema questions
  const detailsRegex = /<details\b[^>]*>([\s\S]*?)<\/details>/gi;
  const faqHtmlChunks = [];
  for (const m of mainHtml.matchAll(detailsRegex)) {
    const fullBlock = m[0];
    const inner = m[1];
    const summaryMatch = inner.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    if (!summaryMatch) continue;
    const summaryHtml = summaryMatch[1].replace(/<span[^>]*aria-hidden=["']true["'][^>]*>[\s\S]*?<\/span>/gi, ' ');
    const question = htmlToText(summaryHtml).replace(/(?:\s*[+\u2212-])+\s*$/, '').trim();
    const restHtml = inner.replace(summaryMatch[0], '');
    const answer = htmlToText(restHtml);

    const isFaq =
      faqSchemaQuestions.has(question.toLowerCase()) ||
      /\?$/.test(question) ||
      /faq/i.test(fullBlock);

    if (isFaq && question && answer) {
      faqItems.push({ question, answer });
      faqHtmlChunks.push(fullBlock);
    }
  }

  for (const chunk of faqHtmlChunks) {
    nonFaqHtml = nonFaqHtml.replace(chunk, ' ');
  }

  // Also capture <article> or <dt>/<dd> FAQ blocks inside a FAQ section if <details> wasn't used
  const faqSectionRegex = /<(?:section|div)\b[^>]*aria-labelledby=["'][^"']*faq[^"']*["'][^>]*>([\s\S]*?)<\/(?:section|div)>/gi;
  for (const secMatch of nonFaqHtml.matchAll(faqSectionRegex)) {
    const secHtml = secMatch[1];
    if (faqItems.length === 0) {
      for (const artMatch of secHtml.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)) {
        const h3Match = artMatch[1].match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
        if (!h3Match) continue;
        const question = htmlToText(h3Match[1]);
        const answerHtml = artMatch[1]
          .replace(h3Match[0], ' ')
          .replace(/<p\b[^>]*>Question\s+\d+\s+of\s+\d+<\/p>/gi, ' ');
        const answer = htmlToText(answerHtml);
        if (question && answer) faqItems.push({ question, answer });
      }
      for (const dtMatch of secHtml.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi)) {
        const question = htmlToText(dtMatch[1]);
        const answer = htmlToText(dtMatch[2]);
        if (question && answer) faqItems.push({ question, answer });
      }
    }
  }

  // Remove FAQ heading/intro wrappers if clearly tagged
  nonFaqHtml = nonFaqHtml.replace(faqSectionRegex, ' ');

  // Also strip footer/header if no <main> existed
  const stripCode = (fragment) =>
    fragment
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, ' ');

  const fullVisibleText = htmlToText(mainHtml);
  const nonFaqText = htmlToText(nonFaqHtml);
  const visibleProseWithoutCode = htmlToText(stripCode(mainHtml));

  // Extract individual <p> and <li> text blocks outside <pre>/<code> for syntax-leak checks
  const proseBlocks = [];
  const mainNoCode = stripCode(mainHtml);
  for (const m of mainNoCode.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = htmlToText(m[2]);
    if (text) proseBlocks.push(text);
  }

  // Extract headings inside <main>
  const headings = [];
  for (const m of mainHtml.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    headings.push({ level: m[1].toLowerCase(), text: htmlToText(m[2]) });
  }

  return {
    route,
    isRedirect,
    title,
    metaDescription,
    robots,
    canonical,
    h1Count: h1Texts.length,
    h1Texts,
    headings,
    jsonLdBlocks,
    jsonLdErrors,
    images,
    links,
    faqItems,
    fullVisibleText,
    nonFaqText,
    visibleProseWithoutCode,
    proseBlocks,
  };
}

/**
 * Strip code blocks, imports, CSS classes, URLs, and HTML attributes from source text
 * before running prose rules (Australian English, prohibited phrases, AI tells).
 * Keeps string literals and JSX/MDX/HTML prose readable while avoiding code-syntax false positives.
 * @param {string} rawText
 * @param {{ file?: string; preserveComments?: boolean }} [opts]
 * @returns {string}
 */
export function extractSourceProse(rawText, opts = {}) {
  let text = String(rawText ?? '');
  const file = opts.file ?? '';

  // Remove fenced code blocks in markdown/mdx
  text = text.replace(/```[\s\S]*?```/g, ' ');
  // Remove inline markdown code spans
  text = text.replace(/`[^`\n]+`/g, ' ');
  // Remove <style>, <script>, and <pre>/<code> blocks
  text = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  text = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');
  text = text.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, ' ');
  text = text.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, ' ');
  // Remove import lines in TS/JS/Astro/MDX
  text = text.replace(/^\s*import\s+.*$/gm, ' ');
  // Remove CSS class attributes, HTML autocomplete tokens, and URLs/paths so Tailwind classes
  // (text-center, transition-colors, grayscale), autocomplete="organization", and filenames (analyze.py) don't trigger spelling rules
  text = text.replace(/\b(?:class|className|class:list|href|src|id|for|name|type|rel|media|sizes|widths|action|autoComplete|autocomplete|data-[a-z0-9-]+|aria-[a-z0-9-]+)=(?:"[^"]*"|'[^']*'|\{[^}]*\})/gi, ' ');
  text = text.replace(/\b(?:transition-colors|bg-[a-z0-9-/]+|text-[a-z0-9-/]+|border-[a-z0-9-/]+)\b/g, ' ');
  text = text.replace(/https?:\/\/[^\s"'`)>}]+/gi, ' ');
  text = text.replace(/\/[a-z0-9_./-]+\.(?:py|mjs|ts|tsx|js|jsx|css|svg|png|jpg|jpeg|webp|csv|json|html|md|mdx)\b/gi, ' ');
  text = text.replace(/\b[a-z0-9_/-]+\.(?:py|mjs|ts|tsx|js|jsx|css|svg|png|jpg|jpeg|webp|csv|json)\b/gi, ' ');

  if (!opts.preserveComments && /\.(?:astro|tsx|ts|mjs|js)$/.test(file)) {
    text = text.replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ');
    text = text.replace(/\/\*[\s\S]*?\*\//g, ' ');
    text = text.replace(/^\s*\/\/.*$/gm, ' ');
  }

  return decodeHtmlEntities(text);
}
