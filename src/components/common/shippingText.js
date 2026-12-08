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

/* The number people read is the total, so while shipping is unknown it must
   not call itself the total. */
export const totalLabel = (order, lang, base) => {
  const quoted = order && order.shipping_status === 'quoted';
  if (quoted) return base;
  return lang === 'ar' ? 'الإجمالي قبل الشحن' : 'Total before shipping';
};

export const shippingTail = (order, lang, formatPrice) => {
  const quoted = order && order.shipping_status === 'quoted';
  if (quoted) {
    return lang === 'ar' ? `يشمل الشحن: ${orderShipping(order, lang, formatPrice)}` : `Includes shipping: ${orderShipping(order, lang, formatPrice)}`;
  }
  return lang === 'ar' ? 'لا يشمل الشحن (يُحدَّد لاحقاً)' : 'Excludes shipping (to be confirmed)';
};
