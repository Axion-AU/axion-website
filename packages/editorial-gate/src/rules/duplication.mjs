/**
 * Deterministic duplication checks:
 *  - FAQ answers copy-pasted or nearly wholly recycled from the page body
 *  - Tautological FAQ answers that merely echo their own question
 *  - Duplicate FAQ answers on the same page
 *  - Duplicate route/product entries in public/llms.txt
 */

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by', 'can', 'could',
  'do', 'does', 'did', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'here',
  'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just', 'may',
  'me', 'more', 'most', 'my', 'no', 'not', 'now', 'of', 'on', 'only', 'or', 'our',
  'out', 'over', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the',
  'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'to', 'too',
  'under', 'up', 'us', 'use', 'used', 'using', 'very', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'why', 'will', 'with', 'would', 'you',
  'your', 'also', 'each', 'both', 'all', 'any', 'about', 'only', 'same', 'one',
]);

function normalizeWords(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9$]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function lightStem(word) {
  if (word.length <= 4) return word;
  return word.replace(/(?:ings?|ed|ies|es|s)$/i, (m) => (m === 'ies' ? 'y' : ''));
}

function contentWords(text) {
  return normalizeWords(text)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map(lightStem);
}

function ngrams(words, n) {
  const out = new Set();
  if (words.length < n) return out;
  for (let i = 0; i <= words.length - n; i += 1) {
    out.add(words.slice(i, i + n).join(' '));
  }
  return out;
}

/**
 * Check FAQ items against non-FAQ body text and against each other.
 * @param {{ question: string; answer: string }[]} faqItems
 * @param {string} nonFaqText
 * @param {{ file?: string; verbatimWindow?: number; bodyContainmentThreshold?: number }} [opts]
 */
export function checkFaqDuplication(faqItems, nonFaqText, opts = {}) {
  const file = opts.file ?? 'input';
  const verbatimWindow = opts.verbatimWindow ?? 12;
  const bodyContainmentThreshold = opts.bodyContainmentThreshold ?? 0.78;
  const findings = [];

  if (!Array.isArray(faqItems) || faqItems.length === 0) {
    return findings;
  }

  const bodyNormWords = normalizeWords(nonFaqText);
  const bodyNgrams = ngrams(bodyNormWords, verbatimWindow);
  const bodyContentSet = new Set(contentWords(nonFaqText));

  const answerSets = [];

  for (const item of faqItems) {
    const ansWords = normalizeWords(item.answer);
    const ansNgrams = ngrams(ansWords, verbatimWindow);
    let verbatimMatch = null;
    for (const gram of ansNgrams) {
      if (bodyNgrams.has(gram)) {
        verbatimMatch = gram;
        break;
      }
    }
    if (verbatimMatch) {
      findings.push({
        file,
        rule: 'faq-verbatim-body-copy',
        match: `${item.question} -> "${verbatimMatch}"`,
      });
    }

    const ansContent = [...new Set(contentWords(item.answer))];
    const qContentSet = new Set(contentWords(item.question));

    if (ansContent.length >= 10 && bodyContentSet.size > 0) {
      let inBody = 0;
      for (const w of ansContent) {
        if (bodyContentSet.has(w)) inBody += 1;
      }
      const containment = inBody / ansContent.length;
      const novelCount = ansContent.length - inBody;
      if (containment >= bodyContainmentThreshold && novelCount <= 5) {
        findings.push({
          file,
          rule: 'faq-redundant-with-body',
          match: `${item.question} (${Math.round(containment * 100)}% overlap, ${novelCount} novel terms)`,
        });
      }
    }

    if (ansContent.length >= 5) {
      let inQuestion = 0;
      for (const w of ansContent) {
        if (qContentSet.has(w)) inQuestion += 1;
      }
      const qRatio = inQuestion / ansContent.length;
      const novelBeyondQuestion = ansContent.length - inQuestion;
      if (qRatio >= 0.7 && novelBeyondQuestion < 8) {
        findings.push({
          file,
          rule: 'faq-tautological-answer',
          match: `${item.question} -> ${item.answer}`,
        });
      }
    }

    answerSets.push({ question: item.question, set: new Set(ansContent) });
  }

  for (let i = 0; i < answerSets.length; i += 1) {
    for (let j = i + 1; j < answerSets.length; j += 1) {
      const a = answerSets[i].set;
      const b = answerSets[j].set;
      if (a.size < 6 || b.size < 6) continue;
      let intersection = 0;
      for (const w of a) if (b.has(w)) intersection += 1;
      const union = a.size + b.size - intersection;
      const jaccard = union > 0 ? intersection / union : 0;
      if (jaccard >= 0.62) {
        findings.push({
          file,
          rule: 'faq-self-duplication',
          match: `"${answerSets[i].question}" overlaps ${Math.round(jaccard * 100)}% with "${answerSets[j].question}"`,
        });
      }
    }
  }

  return findings;
}

/**
 * Check public/llms.txt for duplicate product/route entries.
 * @param {string} llmsText
 * @param {string} [file]
 */
export function checkLlmsTxtDuplication(llmsText, file = 'public/llms.txt') {
  const findings = [];
  const seenUrls = new Map();
  const seenTitles = new Map();

  for (const line of String(llmsText ?? '').split(/\r?\n/)) {
    const m = line.match(/^\s*-\s+\[([^\]]+)\]\(([^)]+)\)/);
    if (!m) continue;
    const title = m[1].trim().toLowerCase();
    const url = m[2].trim().replace(/\/+$/, '').toLowerCase();

    if (seenUrls.has(url)) {
      findings.push({
        file,
        rule: 'llms-duplicate-url',
        match: `${m[1]} (${m[2]})`,
      });
    } else {
      seenUrls.set(url, line);
    }

    if (seenTitles.has(title)) {
      findings.push({
        file,
        rule: 'llms-duplicate-title',
        match: m[1],
      });
    } else {
      seenTitles.set(title, line);
    }
  }

  return findings;
}
