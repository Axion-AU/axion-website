import { parse, parseFragment } from 'parse5';

const NON_CONTENT_TAGS = new Set(['script', 'style', 'noscript', 'template', 'svg']);
const BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'br', 'caption', 'dd',
  'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure',
  'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr',
  'iframe', 'legend', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary',
  'table', 'tbody', 'tfoot', 'thead', 'tr', 'ul',
]);
const HEADING = /^h[1-6]$/;
const FAQ_LABEL = /(?:^|[\s_-])(?:faqs?|(?:common|frequently asked|popular) questions|questions and answers|q\s*&\s*a)(?=$|[\s_-])/i;

function attr(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

function compact(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function isHidden(node) {
  const inlineStyle = attr(node, 'style') ?? '';
  const utilityClasses = new Set((attr(node, 'class') ?? '').split(/\s+/));
  return (
    attr(node, 'hidden') !== undefined ||
    attr(node, 'aria-hidden')?.toLowerCase() === 'true' ||
    (node.tagName === 'input' && attr(node, 'type')?.toLowerCase() === 'hidden') ||
    (utilityClasses.has('hidden') && ![...utilityClasses].some((name) =>
      /:(?:block|inline(?:-block|-flex|-grid)?|flex|grid|table|contents|flow-root)$/.test(name))) ||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!important\s*)?(?:;|$)/i.test(inlineStyle)
  );
}

function isExcluded(node) {
  return NON_CONTENT_TAGS.has(node.tagName) || isHidden(node);
}

function* elements(node, { exclude = () => false } = {}) {
  for (const child of node.childNodes ?? []) {
    if (!child.tagName || exclude(child)) continue;
    yield child;
    yield* elements(child, { exclude });
  }
}

function contentText(node) {
  return (node.childNodes ?? []).map((child) => child.value ?? '').join('');
}

// Separators model default block layout. A line break in the HTML source itself
// is ordinary whitespace, so an inline element never introduces a new space.
function textBlocks(node, { exclude = () => false, skipCode = false } = {}) {
  const parts = [];
  function visit(current) {
    if (isExcluded(current) || exclude(current)) return;
    if (current.nodeName === '#text') {
      parts.push(current.value.replace(/\s+/g, ' '));
      return;
    }
    const tag = current.tagName;
    const block = BLOCK_TAGS.has(tag);
    if (block) parts.push('\n');
    if (!skipCode || (tag !== 'pre' && tag !== 'code')) {
      for (const child of current.childNodes ?? []) visit(child);
    } else if (tag === 'code') {
      parts.push(' ');
    }
    if (tag === 'td' || tag === 'th') parts.push(' ');
    if (block) parts.push('\n');
  }
  visit(node);
  return parts.join('').split('\n').map(compact).filter(Boolean);
}

function nodeText(node, opts) {
  return textBlocks(node, opts).join(' ');
}

/** Decode character references using the HTML parser's text rules. */
export function decodeHtmlEntities(input) {
  const value = String(input ?? '');
  if (!value.includes('&')) return value;
  const fragment = parseFragment(`<title>${value.replaceAll('<', '&lt;')}</title>`);
  return contentText(fragment.childNodes[0]);
}

/** Extract text from an HTML fragment, preserving inline punctuation. */
export function htmlToText(html) {
  return nodeText(parseFragment(String(html ?? '')));
}

/** Iterate top-level structured data nodes, including JSON-LD arrays and graphs. */
export function* jsonLdNodes(blocks) {
  for (const block of Array.isArray(blocks) ? blocks : [blocks]) {
    if (!block || typeof block !== 'object') continue;
    if (Array.isArray(block)) {
      yield* jsonLdNodes(block);
    } else {
      yield block;
      if (block['@graph']) yield* jsonLdNodes(block['@graph']);
    }
  }
}

export function hasSchemaType(node, type) {
  const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
  return types.some((value) => [type, `https://schema.org/${type}`, `http://schema.org/${type}`].includes(value));
}

export function normalizedFaqQuestion(question) {
  return compact(decodeHtmlEntities(question)).toLowerCase();
}

function extractFaq(primary, jsonLdBlocks) {
  const schemaNodes = [...jsonLdNodes(jsonLdBlocks)];
  const byId = new Map(schemaNodes.filter((node) => typeof node['@id'] === 'string').map((node) => [node['@id'], node]));
  const resolveReference = (node) => node && typeof node === 'object' && typeof node['@id'] === 'string'
    ? byId.get(node['@id']) ?? node
    : node;
  const schemaQuestions = new Set();
  for (const block of schemaNodes) {
    if (!hasSchemaType(block, 'FAQPage')) continue;
    for (const item of Array.isArray(block.mainEntity) ? block.mainEntity : [block.mainEntity]) {
      const question = resolveReference(item);
      if (typeof question?.name === 'string') schemaQuestions.add(normalizedFaqQuestion(question.name));
    }
  }

  const nodes = [...elements(primary, { exclude: isExcluded })];
  const faqHeadings = new Set(
    nodes
      .filter((node) => HEADING.test(node.tagName) && FAQ_LABEL.test(nodeText(node)))
      .map((node) => attr(node, 'id'))
      .filter(Boolean),
  );
  const isFaqContainer = (node) =>
    attr(node, 'data-faq') !== undefined ||
    FAQ_LABEL.test(attr(node, 'id') ?? '') ||
    FAQ_LABEL.test(attr(node, 'aria-label') ?? '') ||
    (attr(node, 'aria-labelledby') ?? '').split(/\s+/).some((id) => faqHeadings.has(id) || FAQ_LABEL.test(id));
  function isInsideFaq(node) {
    for (let ancestor = node.parentNode; ancestor && ancestor !== primary; ancestor = ancestor.parentNode) {
      if (isFaqContainer(ancestor)) return true;
      if (ancestor.childNodes?.some((child) => HEADING.test(child.tagName) && FAQ_LABEL.test(nodeText(child)))) return true;
    }
    return false;
  }

  const faqItems = [];
  const excluded = new Set();
  function add(question, answer, consumed) {
    if (!question) return;
    faqItems.push({ question, answer });
    for (const node of consumed) excluded.add(node);
  }

  for (const node of nodes) {
    if (excluded.has(node)) continue;

    if (node.tagName === 'details') {
      const summary = node.childNodes.find((child) => child.tagName === 'summary' && !isExcluded(child));
      if (!summary) continue;
      const question = nodeText(summary);
      if (!schemaQuestions.has(normalizedFaqQuestion(question)) && !(isInsideFaq(node) && question.endsWith('?'))) continue;
      add(question, nodeText(node, { exclude: (child) => child === summary }), [node]);
    } else if (node.tagName === 'dt') {
      const question = nodeText(node);
      if (!schemaQuestions.has(normalizedFaqQuestion(question)) && !isInsideFaq(node)) continue;
      const siblings = node.parentNode.childNodes;
      const answers = [];
      for (let index = siblings.indexOf(node) + 1; index < siblings.length; index += 1) {
        const sibling = siblings[index];
        if (!sibling.tagName || isExcluded(sibling)) continue;
        if (sibling.tagName !== 'dd') break;
        answers.push(sibling);
      }
      add(question, answers.map((answer) => nodeText(answer)).filter(Boolean).join(' '), [node, ...answers]);
    } else if (node.tagName === 'article') {
      const descendants = [...elements(node, {
        exclude: (child) => isExcluded(child) || child.tagName === 'details' || child.tagName === 'article',
      })];
      const heading = descendants.find((child) => HEADING.test(child.tagName));
      if (!heading) continue;
      const question = nodeText(heading);
      if (!schemaQuestions.has(normalizedFaqQuestion(question)) && !(isInsideFaq(node) && question.endsWith('?'))) continue;
      const answer = nodeText(node, {
        exclude: (child) => child === heading || (child.tagName === 'p' && /^Question \d+ of \d+$/i.test(nodeText(child))),
      });
      add(question, answer, [node]);
    }
  }
  return { faqItems, excluded };
}

/** Extract public copy and structural signals from a built HTML document. */
export function extractBuiltHtml(rawHtml, route = '/') {
  const doc = parse(String(rawHtml ?? ''));
  const root = doc.childNodes.find((node) => node.tagName === 'html');
  const head = root.childNodes.find((node) => node.tagName === 'head');
  const body = root.childNodes.find((node) => node.tagName === 'body');
  const headNodes = head.childNodes;
  const meta = (name) => headNodes.find(
    (node) => node.tagName === 'meta' && attr(node, 'name')?.toLowerCase() === name,
  );
  const refresh = headNodes.find(
    (node) => node.tagName === 'meta' && attr(node, 'http-equiv')?.toLowerCase() === 'refresh',
  );
  const titleNode = headNodes.find((node) => node.tagName === 'title');
  const canonicalNode = headNodes.find(
    (node) => node.tagName === 'link' && attr(node, 'rel')?.toLowerCase().split(/\s+/).includes('canonical'),
  );
  const title = titleNode ? compact(contentText(titleNode)) : '';
  const metaDescription = compact(attr(meta('description') ?? {}, 'content') ?? '');
  const robots = compact(attr(meta('robots') ?? {}, 'content') ?? '');
  const canonical = (attr(canonicalNode ?? {}, 'href') ?? '').trim();

  const jsonLdBlocks = [];
  const jsonLdErrors = [];
  for (const node of elements(root, { exclude: (child) => child.tagName === 'template' })) {
    if (node.tagName !== 'script' || attr(node, 'type')?.toLowerCase().trim() !== 'application/ld+json') continue;
    try {
      jsonLdBlocks.push(JSON.parse(contentText(node)));
    } catch (error) {
      jsonLdErrors.push(error.message);
    }
  }

  const visibleNodes = [...elements(body, { exclude: isExcluded })];
  const main = visibleNodes.find((node) => node.tagName === 'main');
  const primary = main ?? body;
  const primaryNodes = main ? [...elements(main, { exclude: isExcluded })] : visibleNodes;
  const { faqItems, excluded: faqNodes } = extractFaq(primary, jsonLdBlocks);
  const headings = primaryNodes
    .filter((node) => HEADING.test(node.tagName))
    .map((node) => ({ level: node.tagName, text: nodeText(node) }));
  const h1Texts = visibleNodes.filter((node) => node.tagName === 'h1').map((node) => nodeText(node));

  const images = visibleNodes.filter((node) => node.tagName === 'img').map((node) => ({
    src: attr(node, 'src') ?? '',
    hasAlt: attr(node, 'alt') !== undefined,
    alt: attr(node, 'alt') ?? '',
  }));
  // Structural checks also cover hidden navigation and links referenced in the head.
  const links = [...elements(root, { exclude: (node) => node.tagName === 'template' })]
    .map((node) => attr(node, 'href'))
    .filter(Boolean);
  const linkDetails = visibleNodes
    .filter((node) => node.tagName === 'a' && attr(node, 'href'))
    .map((node) => ({ href: attr(node, 'href'), text: nodeText(node) || attr(node, 'aria-label') || '' }));
  const accessibilityText = [...new Set(visibleNodes.flatMap((node) => [
    attr(node, 'aria-label'),
    attr(node, 'title'),
    attr(node, 'placeholder'),
    node.tagName === 'input' && /^(?:button|submit|reset)$/i.test(attr(node, 'type') ?? '') ? attr(node, 'value') : '',
  ]).filter(Boolean))];

  // Extract embedded public copy separately so its headings do not count as
  // parent-page headings and the HTML attribute never leaks into page prose.
  const embeddedDocuments = visibleNodes.filter((node) => node.tagName === 'iframe' && attr(node, 'srcdoc') !== undefined)
    .map((node) => ({
      title: attr(node, 'title') ?? '',
      text: nodeText(parse(attr(node, 'srcdoc'))),
    }));
  const supplementalProse = visibleNodes.filter((node) => node.tagName === 'iframe' && attr(node, 'srcdoc') !== undefined)
    .map((node) => nodeText(parse(attr(node, 'srcdoc')), { skipCode: true }));
  const nonFaqBlocks = textBlocks(primary, { exclude: (node) => faqNodes.has(node) });
  const fullVisibleText = nodeText(primary);
  const chromeText = main ? nodeText(body, { exclude: (node) => node === main }) : '';
  const proseBlocks = primaryNodes.filter((node) => node.tagName === 'p' || node.tagName === 'li')
    .map((node) => nodeText(node, { skipCode: true }))
    .filter(Boolean);

  // A refresh directive alone must never exempt a content page from review.
  // A bare immediate redirect may contain an explanatory link and no other copy.
  const redirectTo = (attr(refresh ?? {}, 'content') ?? '').match(/^\s*0\s*;\s*url\s*=\s*(.+?)\s*$/i)?.[1]?.replace(/^(['"])(.*)\1$/, '$2');
  const isRedirect = Boolean(redirectTo && h1Texts.length === 0 && !main &&
    !nodeText(body, { exclude: (node) => node.tagName === 'a' && attr(node, 'href') === redirectTo }));

  return {
    route,
    isRedirect,
    redirectTo,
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
    nonFaqText: nonFaqBlocks.join(' '),
    nonFaqBlocks,
    chromeText,
    linkDetails,
    accessibilityText,
    embeddedDocuments,
    visibleProseWithoutCode: [nodeText(primary, { skipCode: true }), ...supplementalProse].filter(Boolean).join(' '),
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
