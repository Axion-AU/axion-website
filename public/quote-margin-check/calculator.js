function calculate(hours, rate, other, quote, targetPercent) {
  const nums = [hours, rate, other, quote, targetPercent];
  if (nums.some(v => typeof v !== 'number' || !isFinite(v) || v < 0)) throw new RangeError('Invalid input');
  if (quote === 0) throw new RangeError('Quote cannot be zero');
  if (targetPercent >= 100) throw new RangeError('Target must be below 100');
  const cost = hours * rate + other;
  const profit = quote - cost;
  const margin = (profit / quote) * 100;
  const targetQuote = cost / (1 - targetPercent / 100);
  const result = { cost, profit, margin, targetQuote };
  if (!Object.values(result).every(Number.isFinite)) throw new RangeError('Result out of range');
  return result;
}
function formatAUD(value) {
  const grouped = Math.abs(value).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (value < 0 ? '-$' : '$') + grouped;
}
function formatPercent(value) {
  return value.toFixed(1) + '%';
}
if (typeof module !== 'undefined' && module.exports) module.exports = { calculate, formatAUD, formatPercent };
else if (typeof window !== 'undefined') { window.calculate = calculate; window.formatAUD = formatAUD; window.formatPercent = formatPercent; }
