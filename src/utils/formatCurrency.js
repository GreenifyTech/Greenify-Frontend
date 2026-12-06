/**
 * Formats a price for display. Western digits in both languages (Egyptian shops
 * read that way); Arabic keeps the local currency marker.
 * @param {number|string} price
 * @param {string} lang
 * @returns {string}
 */
export const formatPrice = (price, lang = 'en') => {
  const numeric = Number(price) || 0;
  const formatted = numeric.toLocaleString('en-EG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return lang === 'ar' ? `${formatted} ج.م` : `LE ${formatted}`;
};
