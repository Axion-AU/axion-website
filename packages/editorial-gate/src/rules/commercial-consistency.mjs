/**
 * Deterministic commercial, pricing, GST, and scope consistency checks.
 */

/**
 * Check one text block against currency formatting rules and commercial claim invariants.
 * @param {string} text
 * @param {{
 *   file?: string;
 *   currencyPrefix?: string;
 *   forbiddenClaimRules?: { id: string; regex: RegExp; when?: RegExp; message?: string }[];
 * }} [opts]
 */
export function checkCommercialConsistency(text, opts = {}) {
  const file = opts.file ?? 'input';
  const currencyPrefix = opts.currencyPrefix ?? 'A$';
  const input = String(text ?? '');
  const findings = [];

  // 1. Double currency marker e.g. "A$79 AUD"
  const doubleCurrency = input.match(/\bA\$\s*\d[\d,]*(?:\.\d+)?\s+AUD\b/i);
  if (doubleCurrency) {
    findings.push({
      file,
      rule: 'commercial-double-currency',
      match: doubleCurrency[0],
    });
  }

  // 2. Unprefixed bare "$" prices in Australian dollar copy (ignore code/env/$schema/${...})
  if (currencyPrefix === 'A$') {
    const stripped = input
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`\n]+`/g, ' ')
      .replace(/\$\{[^}]+\}/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ');
    const bareDollar = stripped.match(
      /(?<![A-Za-z0-9_$])\$(?:0|[1-9]\d{0,5}(?:,\d{3})*)(?:\.\d+)?(?=\s*(?:\/(?:mo|month|yr|year)|ex\s+GST|incl\.?\s+GST|AUD|one-off|setup|brief|report|audit|pack|spend|per\b)|\s+spent\b)/i,
    );
    if (bareDollar) {
      findings.push({
        file,
        rule: 'commercial-missing-aud-prefix',
        match: bareDollar[0],
      });
    }
  }

  // 3. Profile / config-supplied commercial claim invariants
  for (const rule of opts.forbiddenClaimRules ?? []) {
    if (rule.when && !rule.when.test(input)) continue;
    const m = input.match(rule.regex);
    if (m) {
      findings.push({
        file,
        rule: `commercial-claim:${rule.id}`,
        match: m[0],
        ...(rule.message ? { message: rule.message } : {}),
      });
    }
  }

  return findings;
}

function priceAmount(value) {
  const match = String(value ?? '').replace(/,/g, '').match(/(?:A\$|\$)?\s*(\d+(?:\.\d+)?)/i);
  return match ? Number(match[1]) : null;
}

function offerType(value) {
  return (Array.isArray(value) ? value : [value]).some((type) => String(type).toLowerCase() === 'offer');
}

/**
 * Compare confidently attributable prices in rendered prose and JSON-LD with
 * the site's canonical offer registry. Prose checks intentionally require a
 * single registered offer name in a block to avoid pairing adjacent cards.
 * @param {any} page Extracted built-page payload
 * @param {{id?: string; name: string; price: string; gst?: string}[]} registry
 */
export function checkOfferRegistry(page, registry = []) {
  const file = page?.route ?? 'input';
  const findings = [];
  if (!Array.isArray(registry) || registry.length === 0) return findings;

  const offers = [];
  const visit = (value, inheritedName = '') => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item, inheritedName);
      return;
    }
    const name = typeof value.name === 'string' ? value.name : inheritedName;
    if (offerType(value['@type'])) offers.push({ offer: value, name });
    for (const [key, child] of Object.entries(value)) {
      if (child && typeof child === 'object') visit(child, key === 'offers' ? name : inheritedName || name);
    }
  };
  for (const block of page?.jsonLdBlocks ?? []) visit(block);

  for (const { offer, name } of offers) {
    const matched = registry.filter((item) => name && name.toLowerCase() === item.name.toLowerCase());
    if (matched.length !== 1) continue;
    const item = matched[0];
    const expected = priceAmount(item.price);
    const actual = priceAmount(offer.price);
    if (expected !== null && actual !== null && expected !== actual) {
      findings.push({
        file,
        rule: 'commercial-registry-jsonld-price',
        match: `${name}: ${offer.price} ${offer.priceCurrency ?? ''}`.trim(),
        message: `Structured offer price differs from the registered ${item.price} price.`,
      });
    }
    if (actual !== null && String(offer.priceCurrency ?? '').toUpperCase() !== 'AUD') {
      findings.push({
        file,
        rule: 'commercial-registry-jsonld-currency',
        match: `${name}: ${offer.priceCurrency ?? '(missing currency)'}`,
        message: 'Registered Axion prices use Australian dollars (AUD).',
      });
    }
  }

  const blocks = Array.isArray(page?.proseBlocks) && page.proseBlocks.length
    ? page.proseBlocks
    : String(page?.visibleProseWithoutCode ?? page?.nonFaqText ?? '').split(/(?<=[.!?])\s+/);
  for (const block of blocks) {
    const text = String(block ?? '');
    const matchingItems = registry.filter((item) => item.name && text.toLowerCase().includes(item.name.toLowerCase()));
    if (matchingItems.length !== 1) continue;
    const item = matchingItems[0];
    const expected = priceAmount(item.price);
    const prices = [...text.matchAll(/\bA\$\s*\d[\d,]*(?:\.\d+)?(?:\s*\/\s*(?:month|mo|year|yr))?/gi)];
    // Multi-offer paragraphs commonly put several named services and prices
    // side-by-side. Without reliable sentence-to-offer alignment, leave those
    // to structured Offer checks and avoid assigning a neighbour's price.
    if (expected !== null && prices.length === 1) {
      for (const match of prices) {
        const actual = priceAmount(match[0]);
        if (actual !== null && actual !== expected) {
          findings.push({
            file,
            rule: 'commercial-registry-prose-price',
            match: `${item.name}: ${match[0]}`,
            message: `Published price differs from the registered ${item.price} price.`,
          });
          break;
        }
      }
    }
    if (item.gst && item.gst.toLowerCase() !== 'n/a') {
      const gstTerms = [...text.matchAll(/\b(?:ex(?:cluding)?\s+GST|incl(?:uding)?\.?\s+GST|GST\s+included|plus\s+GST)\b/gi)];
      const expectedIncl = /incl/i.test(item.gst);
      const conflicting = gstTerms.find((term) => expectedIncl
        ? /ex(?:cluding)?\s+GST|plus\s+GST/i.test(term[0])
        : /incl(?:uding)?\.?\s+GST|GST\s+included/i.test(term[0]));
      if (conflicting && gstTerms.length === 1 && prices.length === 1) {
        findings.push({
          file,
          rule: 'commercial-registry-prose-gst',
          match: `${item.name}: ${conflicting[0]}`,
          message: `GST treatment differs from the registered ${item.gst} term.`,
        });
      }
    }
  }
  return findings;
}
