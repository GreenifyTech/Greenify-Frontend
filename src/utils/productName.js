/* One name per plant per language. The cart, the checkout summary and the
   order lines all read the same way, so a shop in Arabic never shows an
   English plant name beside an Arabic one. */
export const productLineName = (item, lang) => {
  if (!item) return '';
  if (lang === 'ar') return item.product_name_ar || item.name_ar || item.product_name || item.name || '';
  return item.product_name || item.name || item.name_ar || '';
};
