const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const formatMoney = (value: number): string => currency.format(value);
export const formatCompactMoney = (value: number): string => '$' + compact.format(value);
export const monthName = (year: number, month: number, style: 'short' | 'long' = 'short'): string =>
  new Date(year, month - 1, 1).toLocaleString('en-US', { month: style, year: style === 'long' ? 'numeric' : '2-digit' });
