import { shippingWords, totalLabel } from '../components/common/shippingText';
import { shippingApi } from '../api/shippingApi';
import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orderApi } from '../api/orderApi';
import { track } from '../utils/analytics';
import { EGYPT_GOVERNORATES, governorateLabel } from '../constants/egypt';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';

const newCheckoutKey = () => (
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `chk-${Date.now()}-${Math.random().toString(16).slice(2)}`
);

const Checkout = () => {
  const { cartItems, cart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { t, lang } = useLang();
  const navigate = useNavigate();

  // One key per checkout attempt: a double-tap or a retried request returns the
  // order already placed instead of placing a second one.
  const attemptKey = useRef(null);
  // disabled only bites after a re-render, so the guard that actually stops a
  // double tap is a ref read at the top of submit.
  const inFlight = useRef(false);

  const [placed, setPlaced] = useState(null);
  const [terms, setTerms] = useState(null);
  useEffect(() => { shippingApi.get().then(setTerms).catch(() => setTerms(null)); }, []);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    governorate: '',
    area: '',
    name: user?.full_name || '',
    phone: user?.phone || '',
    notes: '',
  });

  useEffect(() => {
    if (!placed && cartItems.length === 0) navigate('/cart');
  }, [cartItems, placed, navigate]);

  // Reaching checkout with something in the cart is the step before the order.
  useEffect(() => {
    if (!placed && cartItems.length > 0) track('checkout_started');
  }, [placed, cartItems.length]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.governorate) {
      toast.error(t('choose_governorate'));
      return;
    }
    if (!form.area.trim() || !form.phone.trim() || !form.name.trim()) {
      toast.error(t('required_field'));
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    if (!attemptKey.current) attemptKey.current = newCheckoutKey();
    setSubmitting(true);
    try {
      const order = await orderApi.placeOrder({
        items: cartItems.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
        payment_method: 'cash_on_delivery',
        shipping_address: `${form.governorate}, ${form.area}`,
        shipping_governorate: form.governorate,
        contact_name: form.name.trim(),
        contact_phone: form.phone.trim(),
        notes: form.notes,
        idempotency_key: attemptKey.current,
      });
      setPlaced(order);
      track('order_placed', { orderId: order.order_id });
      // The server already emptied the cart. Refreshing it here is housekeeping,
      // and a failure must not read as a failed order.
      clearCart().catch(() => {});
    } catch (err) {
      const detail = err?.response?.data?.detail;
      // A validator rejection arrives as a list of field errors, not a sentence.
      const fieldMessage = Array.isArray(detail)
        ? detail.map((row) => String(row?.msg || '').replace(/^Value error,\s*/, '')).filter(Boolean)[0]
        : null;
      toast.error(typeof detail === 'string' ? detail : fieldMessage || t('order_failed'));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sprout/15 text-sprout">
          <CheckCircle2 size={28} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">{t('order_placed')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('order_number', { id: placed.order_id })}</p>
        <p className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-ink">
          {placed.shipping_status === 'quoted' ? t('pay_cash', { total: formatPrice(placed.total, lang) }) : (lang === 'ar' ? `ادفع ${formatPrice(placed.total, lang)} ثمن الأصناف نقدًا عند الوصول. الشحن ما زال يُحدَّد لاحقاً.` : `Pay ${formatPrice(placed.total, lang)} for the items in cash when it arrives. Shipping is still to be confirmed.`)}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to={`/orders/${placed.order_id}`} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
            {t('view_order')}
          </Link>
          <Link to="/products" className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink">
            {t('continue_shopping')}
          </Link>
        </div>
      </div>
    );
  }

  const fieldClass = 'w-full rounded-xl border border-field-line bg-page px-3 py-2.5 text-sm text-ink focus:border-primary';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('checkout_title')}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-surface p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <MapPin size={18} aria-hidden="true" /> {t('delivery_details')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('governorate')}</span>
              <select
                value={form.governorate}
                onChange={update('governorate')}
                className={`${fieldClass} ${form.governorate ? '' : 'text-ink-soft'}`}
              >
                <option value="">{t('choose_governorate')}</option>
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov.value} value={gov.value}>{governorateLabel(gov.value, lang)}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('checkout_name')}</span>
              <input
                value={form.name}
                onChange={update('name')}
                autoComplete="name"
                className={fieldClass}
                dir="auto"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('phone')}</span>
              <input value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" className={fieldClass} />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('area')}</span>
            <input value={form.area} onChange={update('area')} autoComplete="street-address" className={fieldClass} />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('notes')}</span>
            <textarea value={form.notes} onChange={update('notes')} rows={3} className={fieldClass} />
          </label>

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50">
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? t('placing_order') : t('place_order')}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="text-base font-bold">{t('order_summary')}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cartItems.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="truncate text-ink-soft">{item.product_name} x {item.quantity}</span>
                <span className="whitespace-nowrap font-semibold">{formatPrice(item.subtotal, lang)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
            <span className="font-semibold">{terms && terms.configured ? t('total') : totalLabel(null, lang, t('total'))}</span>
            <span className="font-display text-lg font-extrabold text-clay">{formatPrice(cart?.total || 0, lang)}</span>
          </div>
          <p className="mt-2 flex items-center justify-between text-xs text-ink-soft">
            <span>{shippingWords(lang).label}</span>
            <span>{terms && terms.configured ? ((terms.fee === 0 || (terms.free_over != null && Number(cart?.total || 0) >= terms.free_over)) ? shippingWords(lang).free : formatPrice(terms.fee, lang)) : shippingWords(lang).pending}</span>
          </p>
          <p className="mt-3 text-xs text-ink-soft">{t('delivery_note')}</p>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
