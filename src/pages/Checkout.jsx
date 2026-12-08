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


/* Payment. Cash on delivery is the only method that takes money. The card form
   is a real form in every way except one: nothing is charged and nothing typed
   leaves the page. It validates like a shop's form, because a form that accepts
   any sixteen digits is the tell that it is not one. The single line at the
   bottom of the screen says what is happening and hands over a test card. */
const PAY = {
  en: {
    title: 'Payment',
    cod: 'Cash on delivery',
    codNote: 'Pay the courier in cash when the order arrives.',
    card: 'Card',
    instapay: 'InstaPay',
    number: 'Card number',
    expiry: 'Expiry date',
    cvc: 'Security code',
    numberPlaceholder: '1234 1234 1234 1234',
    expiryPlaceholder: 'MM/YY',
    cvcPlaceholder: '123',
    errNumber: 'Check the card number.',
    errExpiry: 'Check the expiry date.',
    errCvc: 'Check the security code.',
    demo: 'Orders are paid in cash on delivery. The card form is a demonstration: nothing is charged, and nothing you type leaves this page. To try it, use ⁦4242 4242 4242 4242⁩ with any future date and any ⁦CVC⁩.',
  },
  ar: {
    title: 'الدفع',
    cod: 'الدفع عند الاستلام',
    codNote: 'ادفع للمندوب نقدًا عند وصول الطلب.',
    card: 'بطاقة',
    instapay: 'إنستاباي',
    number: 'رقم البطاقة',
    expiry: 'تاريخ الانتهاء',
    cvc: 'رمز التحقق',
    numberPlaceholder: '1234 1234 1234 1234',
    expiryPlaceholder: 'MM/YY',
    cvcPlaceholder: '123',
    errNumber: 'اتأكد من رقم البطاقة.',
    errExpiry: 'اتأكد من تاريخ الانتهاء.',
    errCvc: 'اتأكد من رمز التحقق.',
    demo: 'الطلب بيتدفع كاش عند الاستلام. نموذج البطاقة للعرض بس: مفيش أي مبلغ بيتحصل، وأي حاجة بتكتبها مش بتخرج من الصفحة. للتجربة استخدم ⁦4242 4242 4242 4242⁩ مع أي تاريخ مستقبلي وأي ⁦CVC⁩.',
  },
};

const cardDigits = (value) => String(value || '').replace(/\D/g, '');
const groupCardNumber = (value) => cardDigits(value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = (value) => {
  const d = cardDigits(value).slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
};
// The same check a shop runs before it asks the bank. 4242 4242 4242 4242 passes.
const luhnOk = (value) => {
  const d = cardDigits(value);
  if (d.length < 13 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i += 1) {
    let digit = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
};
const expiryOk = (value) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(value || ''));
  if (!m) return false;
  const month = Number(m[1]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return new Date(2000 + Number(m[2]), month, 1) > new Date(now.getFullYear(), now.getMonth(), 1);
};

const newCheckoutKey = () => (
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `chk-${Date.now()}-${Math.random().toString(16).slice(2)}`
);

const Checkout = () => {
  const { cartItems, cart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { t, lang } = useLang();
  const pay = PAY[lang === 'ar' ? 'ar' : 'en'];
  const navigate = useNavigate();

  // One key per checkout attempt: a double-tap or a retried request returns the
  // order already placed instead of placing a second one.
  const attemptKey = useRef(null);
  // disabled only bites after a re-render, so the guard that actually stops a
  // double tap is a ref read at the top of submit.
  const inFlight = useRef(false);

  const [placed, setPlaced] = useState(null);
  const [payMethod, setPayMethod] = useState('cash_on_delivery');
  // Card values live here and nowhere else: they are never put in the order
  // payload, never logged, and gone when the page is left.
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });
  const [cardErrors, setCardErrors] = useState({});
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
    if (payMethod === 'card_demo') {
      const found = {};
      if (!luhnOk(card.number)) found.number = pay.errNumber;
      if (!expiryOk(card.expiry)) found.expiry = pay.errExpiry;
      if (!/^\d{3,4}$/.test(card.cvc)) found.cvc = pay.errCvc;
      setCardErrors(found);
      if (Object.keys(found).length > 0) return;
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


          <div className="rounded-2xl border border-line p-4">
            <h2 className="text-base font-bold">{pay.title}</h2>
            <div className="mt-3 space-y-2">
              {[
                { id: 'cash_on_delivery', label: pay.cod, note: pay.codNote },
                { id: 'card_demo', label: pay.card, note: '' },
                { id: 'instapay_demo', label: pay.instapay, note: '' },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${
                    payMethod === option.id ? 'border-primary bg-primary-soft/40' : 'border-line'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    className="mt-1"
                    checked={payMethod === option.id}
                    onChange={() => setPayMethod(option.id)}
                  />
                  <span>
                    <span className="font-semibold text-ink">{option.label}</span>
                    {option.note && <span className="mt-0.5 block text-xs text-ink-soft">{option.note}</span>}
                  </span>
                </label>
              ))}
            </div>

            {payMethod === 'card_demo' && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block font-medium text-ink">{pay.number}</span>
                  <input
                    value={card.number}
                    onChange={(event) => setCard((prev) => ({ ...prev, number: groupCardNumber(event.target.value) }))}
                    onBlur={() => setCardErrors((prev) => ({ ...prev, number: luhnOk(card.number) ? undefined : pay.errNumber }))}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    dir="ltr"
                    placeholder={pay.numberPlaceholder}
                    aria-invalid={Boolean(cardErrors.number)}
                    className={`${fieldClass} ${cardErrors.number ? 'border-danger' : ''}`}
                  />
                  {cardErrors.number && <span className="mt-1 block text-xs text-danger">{cardErrors.number}</span>}
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-ink">{pay.expiry}</span>
                  <input
                    value={card.expiry}
                    onChange={(event) => setCard((prev) => ({ ...prev, expiry: formatExpiry(event.target.value) }))}
                    onBlur={() => setCardErrors((prev) => ({ ...prev, expiry: expiryOk(card.expiry) ? undefined : pay.errExpiry }))}
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    dir="ltr"
                    placeholder={pay.expiryPlaceholder}
                    aria-invalid={Boolean(cardErrors.expiry)}
                    className={`${fieldClass} ${cardErrors.expiry ? 'border-danger' : ''}`}
                  />
                  {cardErrors.expiry && <span className="mt-1 block text-xs text-danger">{cardErrors.expiry}</span>}
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-ink">{pay.cvc}</span>
                  <input
                    value={card.cvc}
                    onChange={(event) => setCard((prev) => ({ ...prev, cvc: cardDigits(event.target.value).slice(0, 4) }))}
                    onBlur={() => setCardErrors((prev) => ({ ...prev, cvc: /^\d{3,4}$/.test(card.cvc) ? undefined : pay.errCvc }))}
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    dir="ltr"
                    placeholder={pay.cvcPlaceholder}
                    aria-invalid={Boolean(cardErrors.cvc)}
                    className={`${fieldClass} ${cardErrors.cvc ? 'border-danger' : ''}`}
                  />
                  {cardErrors.cvc && <span className="mt-1 block text-xs text-danger">{cardErrors.cvc}</span>}
                </label>
              </div>
            )}
          </div>

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50">
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? t('placing_order') : t('place_order')}
          </button>
          <p className="text-xs leading-relaxed text-ink-soft">{pay.demo}</p>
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
