/* One wording for shipping on an order, used by checkout, the order page and
   the admin list, so the customer and the admin read the same words. */
export const shippingWords = (lang) => (lang === 'ar'
  ? { label: 'الشحن', pending: 'يُحدَّد لاحقاً', free: 'مجاني' }
  : { label: 'Shipping', pending: 'To be confirmed', free: 'Free' });

/* Before an address is chosen the shop can only say where its fees start. */
export const fromLabel = (lang) => (lang === 'ar' ? 'يبدأ من' : 'From');

/* The fee for a governorate, straight from the shop's own tiers. */
export const feeForGovernorate = (terms, governorate) => {
  if (!terms || !terms.configured) return null;
  if (governorate && terms.fees && terms.fees[governorate] != null) return Number(terms.fees[governorate]);
  if (terms.fee != null) return Number(terms.fee);
  return null;
};

/* The smallest fee the shop charges, for a cart that has no address yet. */
export const lowestFee = (terms) => {
  if (!terms || !terms.configured) return null;
  const fees = Object.values(terms.fees || {}).map(Number);
  if (fees.length) return Math.min(...fees);
  return terms.fee != null ? Number(terms.fee) : null;
};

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
