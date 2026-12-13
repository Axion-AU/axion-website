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
