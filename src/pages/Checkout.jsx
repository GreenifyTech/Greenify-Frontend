import { feeForGovernorate, shippingWords, totalLabel } from '../components/common/shippingText';
import { shippingApi } from '../api/shippingApi';
import { profileApi } from '../api/profileApi';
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
import { productLineName } from '../utils/productName';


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

/* What a delivery needs before an order can be placed, in the page's language.
   These are our own messages, not the browser's English tooltip. */
const FIELD_COPY = {
  en: {
    governorate: 'Choose the governorate we deliver to.',
    name: 'Write the name the courier should ask for, at least 3 letters.',
    phone: 'Write an 11-digit mobile number starting 01, or the +20 form.',
    area: 'Write the street and building, at least 10 characters.',
  },
  ar: {
    governorate: 'اختار المحافظة اللي هنوصّل لها.',
    name: 'اكتب الاسم اللي المندوب يسأل عليه، 3 حروف على الأقل.',
    phone: 'اكتب رقم موبايل 11 رقم يبدأ بـ 01، أو بصيغة +20.',
    area: 'اكتب الشارع ورقم العمارة، 10 حروف على الأقل.',
  },
};

// 01012345678, or +201012345678, or 00201012345678.
const phoneOk = (value) => {
  const raw = String(value || '').replace(/[\s-]/g, '');
  if (/^01\d{9}$/.test(raw)) return true;
  const international = raw.replace(/^\+?20/, '0').replace(/^0020/, '0');
  return /^01\d{9}$/.test(international);
};

// Every field the courier needs says so on its own label. An empty field that
// only reveals itself as required after Confirm is the customer's problem to
// discover; the asterisk is the same one screen readers get as a word.
const RequiredMark = () => (
  <>
    <span className="text-clay" aria-hidden="true"> *</span>
    <span className="sr-only">required</span>
  </>
);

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
  const { cartItems, cart, clearCart, settled } = useContext(CartContext);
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
  const [fieldErrors, setFieldErrors] = useState({});
  const [cardErrors, setCardErrors] = useState({});
  const [terms, setTerms] = useState(null);
  useEffect(() => { shippingApi.get().then(setTerms).catch(() => setTerms(null)); }, []);
  // The governorate is known from the profile, so the customer confirms a filled
  // field instead of walking a list of 27. The picker stays, as a change.
  const [profileGovernorate, setProfileGovernorate] = useState('');
  // Until the profile answers, the fields it fills are shown as still coming, not
  // as questions the customer has already answered.
  const [profileReady, setProfileReady] = useState(false);
  useEffect(() => {
    profileApi.getMe()
      .then((data) => {
        if (!data?.governorate) return;
        setProfileGovernorate(data.governorate);
        setForm((prev) => (prev.governorate ? prev : { ...prev, governorate: data.governorate }));
      })
      .catch(() => {})
      .finally(() => setProfileReady(true));
  }, []);

  // Name and phone arrive with the signed-in user, which can land after first paint.
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.full_name || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    governorate: '',
    area: '',
    name: user?.full_name || '',
    phone: user?.phone || '',
    notes: '',
  });

  // Only a cart that has answered and come back empty sends the shopper away.
  // On a direct load the first render has no items yet, and the answer arrives
  // a moment later; bouncing on that first render is what used to empty the
  // checkout page back to the cart every time.
  useEffect(() => {
    if (!placed && settled && cartItems.length === 0) navigate('/cart', { replace: true });
  }, [cartItems, placed, settled, navigate]);

  // Reaching checkout with something in the cart is the step before the order.
  useEffect(() => {
    if (!placed && cartItems.length > 0) track('checkout_started');
  }, [placed, cartItems.length]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const copy = FIELD_COPY[lang === 'ar' ? 'ar' : 'en'];
    const missing = {};
    if (!form.governorate) missing.governorate = copy.governorate;
    if (form.name.trim().length < 3) missing.name = copy.name;
    if (!phoneOk(form.phone)) missing.phone = copy.phone;
    if (form.area.trim().length < 10) missing.area = copy.area;
    setFieldErrors(missing);
    if (Object.keys(missing).length > 0) return;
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
      // Save the address the order went to, so the next checkout opens prefilled.
      if (!profileGovernorate && form.governorate) {
        profileApi.updateMe({ governorate: form.governorate }).catch(() => {});
      }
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
      <div className="mx-auto max-w-lg px-[clamp(16px,4vw,32px)] py-[clamp(48px,7vw,80px)] text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sprout/15 text-sprout">
          <CheckCircle2 size={28} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">{t('order_placed')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('order_number', { id: placed.order_id })}</p>
        <p className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-ink">
          {placed.shipping_status === 'quoted' ? t('pay_cash', { total: formatPrice(placed.total, lang) }) : (lang === 'ar' ? `ادفع ${formatPrice(placed.total, lang)} ثمن الأصناف نقدًا عند الوصول. الشحن ما زال يُحدَّد لاحقاً.` : `Pay ${formatPrice(placed.total, lang)} for the items in cash when it arrives. Shipping is still to be confirmed.`)}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to={`/orders/${placed.order_id}`} className="rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
            {t('view_order')}
          </Link>
          <Link to="/products" className="rounded-medium border border-line px-5 py-3 text-sm font-semibold text-ink">
            {t('continue_shopping')}
          </Link>
        </div>
      </div>
    );
  }

  // The cart has not answered yet: this page cannot yet know whether there is
  // anything to pay for, so it waits rather than showing an empty order.
  if (!settled) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  const fieldClass = 'w-full rounded-medium border border-field-line bg-page min-h-11 px-3 py-2 text-base text-ink sm:text-sm focus:border-primary';

  // Shipping comes from the tier the chosen governorate falls in, so the customer
  // sees the exact amount before confirming rather than a "from" price.
  const itemsTotal = Number(cart?.total || 0);
  const shippingFee = feeForGovernorate(terms, form.governorate);
  const shippingFree = terms?.configured && terms.free_over != null && itemsTotal >= terms.free_over;
  const shippingText = !terms || !terms.configured
    ? shippingWords(lang).pending
    : shippingFree
      ? shippingWords(lang).free
      : shippingFee != null
        ? formatPrice(shippingFee, lang)
        : shippingWords(lang).pending;

  return (
    <div className="mx-auto max-w-6xl px-[clamp(16px,4vw,32px)] py-[clamp(24px,3vw,40px)]">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('checkout_title')}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-line bg-surface p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <MapPin size={18} aria-hidden="true" /> {t('delivery_details')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('governorate')}<RequiredMark /></span>
              <select
                value={form.governorate}
                onChange={update('governorate')}
                disabled={!profileReady}
                aria-required="true"
                className={`${fieldClass} ${form.governorate ? '' : 'text-ink-soft'} ${profileReady ? '' : 'opacity-60'}`}
              >
                {profileReady ? (
                  <option value="">{t('choose_governorate')}</option>
                ) : (
                  <option value="">…</option>
                )}
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov.value} value={gov.value}>{governorateLabel(gov.value, lang)}</option>
                ))}
              </select>
              {fieldErrors.governorate && <span className="mt-1 block text-xs text-danger">{fieldErrors.governorate}</span>}
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('checkout_name')}<RequiredMark /></span>
              <input
                value={form.name}
                onChange={update('name')}
                autoComplete="name"
                aria-required="true"
                className={`${fieldClass} ${fieldErrors.name ? 'border-danger' : ''}`}
                dir="auto"
              />
              {fieldErrors.name && <span className="mt-1 block text-xs text-danger">{fieldErrors.name}</span>}
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('phone')}<RequiredMark /></span>
              <input value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" aria-required="true" placeholder="01xxxxxxxxx" dir="ltr" className={`${fieldClass} ${fieldErrors.phone ? 'border-danger' : ''}`} />
              {fieldErrors.phone && <span className="mt-1 block text-xs text-danger">{fieldErrors.phone}</span>}
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('area')}<RequiredMark /></span>
            <input value={form.area} onChange={update('area')} autoComplete="street-address" aria-required="true" dir="auto" className={`${fieldClass} ${fieldErrors.area ? 'border-danger' : ''}`} />
            {fieldErrors.area && <span className="mt-1 block text-xs text-danger">{fieldErrors.area}</span>}
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('notes')}</span>
            <textarea value={form.notes} onChange={update('notes')} rows={3} dir="auto" className={fieldClass} />
          </label>


          <div className="rounded-2xl border border-line p-4">
            <h2 className="text-base font-bold">{pay.title}</h2>
            <div className="mt-3 space-y-2">
              {[
                { id: 'cash_on_delivery', label: pay.cod, note: pay.codNote },
                { id: 'card_demo', label: pay.card, note: '' },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-medium border p-3 text-sm ${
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

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50">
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
                <span className="truncate text-ink-soft">{productLineName(item, lang)} x {item.quantity}</span>
                <span className="whitespace-nowrap font-semibold">{formatPrice(item.subtotal, lang)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
            <span className="font-semibold">{shippingFee != null || shippingFree ? t('total') : totalLabel(null, lang, t('total'))}</span>
            <span className="font-display text-lg font-extrabold text-clay">
              {formatPrice(shippingFee != null ? itemsTotal + shippingFee : itemsTotal, lang)}
            </span>
          </div>
          <p className="mt-2 flex items-center justify-between text-xs text-ink-soft">
            <span>{form.governorate ? `${shippingWords(lang).label} · ${governorateLabel(form.governorate, lang)}` : shippingWords(lang).label}</span>
            <span>{shippingText}</span>
          </p>
          <p className="mt-3 text-xs text-ink-soft">{t('delivery_note')}</p>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
