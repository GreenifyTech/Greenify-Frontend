/* One wording for shipping on an order, used by checkout, the order page and
   the admin list, so the customer and the admin read the same words. */
export const shippingWords = (lang) => (lang === 'ar'
  ? { label: 'الشحن', pending: 'يُحدَّد لاحقاً', free: 'مجاني' }
  : { label: 'Shipping', pending: 'To be confirmed', free: 'Free' });

export const orderShipping = (order, lang, formatPrice) => {
  const w = shippingWords(lang);
  if (!order || order.shipping_status !== 'quoted') return w.pending;
  return Number(order.shipping_fee) === 0 ? w.free : formatPrice(order.shipping_fee, lang);
};
