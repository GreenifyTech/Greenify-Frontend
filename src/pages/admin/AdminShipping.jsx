import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

import { shippingApi } from '../../api/shippingApi';
import { EGYPT_GOVERNORATES, governorateLabel } from '../../constants/egypt';
import { useLang } from '../../context/LangContext';

/* The four facts the Shipping page and checkout read. Every field starts
   empty, and empty means "not published" rather than zero: while any of them
   is missing, orders are placed with shipping marked to be confirmed. */
const COPY = {
  en: {
    title: 'Shipping terms',
    sub: 'What the shop charges for delivery, how long it takes and where it delivers. The shipping page and checkout read these.',
    published: 'Published. The shipping page shows these terms and new orders are quoted this fee.',
    unpublished: 'Not published yet. The shipping page says the terms are being finalised and new orders are marked "shipping to be confirmed" with no fee added.',
    missing: 'Still needed:',
    missFee: 'the delivery fee',
    missDays: 'the delivery days',
    missFree: 'the free-delivery threshold, or a tick in "no free-delivery threshold"',
    missGov: 'at least one governorate (with none ticked the shop would deliver nowhere)',
    fee: 'Delivery fee (EGP)',
    freeOver: 'Free delivery from (EGP)',
    noFree: 'No free-delivery threshold',
    days: 'Delivery time (working days)',
    from: 'From',
    to: 'To',
    where: 'Governorates served',
    all: 'Select all',
    none: 'Clear',
    save: 'Save terms',
    saved: 'Shipping terms saved',
    failed: 'Could not save the shipping terms',
    loadFailed: 'Could not load the shipping terms',
    hint: 'The fee, the delivery days and at least one governorate are required. The free-delivery threshold is optional.',
  },
  ar: {
    title: 'شروط الشحن',
    sub: 'ما يحسبه المتجر مقابل التوصيل، وكم يستغرق، وإلى أين يصل. صفحة الشحن وإتمام الطلب يقرآن هذه القيم.',
    published: 'منشورة. صفحة الشحن تعرض هذه الشروط والطلبات الجديدة تُحسب برسوم التوصيل هذه.',
    unpublished: 'غير منشورة بعد. صفحة الشحن تقول إن الشروط قيد الإعداد، والطلبات الجديدة تُسجَّل «الشحن يُحدَّد لاحقاً» دون إضافة رسوم.',
    missing: 'المطلوب بعد:',
    missFee: 'رسوم التوصيل',
    missDays: 'مدة التوصيل',
    missFree: 'حدّ التوصيل المجاني، أو تحديد «لا يوجد حدّ للتوصيل المجاني»',
    missGov: 'محافظة واحدة على الأقل (بدون أي محافظة لن يوصّل المتجر إلى أي مكان)',
    fee: 'رسوم التوصيل (جنيه)',
    freeOver: 'توصيل مجاني بدءاً من (جنيه)',
    noFree: 'لا يوجد حدّ للتوصيل المجاني',
    days: 'مدة التوصيل (أيام عمل)',
    from: 'من',
    to: 'إلى',
    where: 'المحافظات المخدومة',
    all: 'تحديد الكل',
    none: 'إلغاء التحديد',
    save: 'حفظ الشروط',
    saved: 'تم حفظ شروط الشحن',
    failed: 'تعذّر حفظ شروط الشحن',
    loadFailed: 'تعذّر تحميل شروط الشحن',
    hint: 'رسوم التوصيل ومدة التوصيل ومحافظة واحدة على الأقل مطلوبة. حدّ التوصيل المجاني اختياري.',
  },
};

const field =
  'w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none transition-colors focus:border-primary';
const label = 'mb-1 block text-xs font-semibold text-ink-soft';

const AdminShipping = () => {
  const { lang } = useLang();
  const c = COPY[lang === 'ar' ? 'ar' : 'en'];
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [form, setForm] = useState({
    fee: '', free_over: '', no_free_shipping: false, days_min: '', days_max: '', governorates: [],
  });

  const load = (terms) => {
    setConfigured(Boolean(terms.configured));
    setForm({
      fee: terms.fee == null ? '' : String(terms.fee),
      free_over: terms.free_over == null ? '' : String(terms.free_over),
      no_free_shipping: Boolean(terms.no_free_shipping),
      days_min: terms.days_min == null ? '' : String(terms.days_min),
      days_max: terms.days_max == null ? '' : String(terms.days_max),
      governorates: terms.governorates || [],
    });
  };

  useEffect(() => {
    let alive = true;
    shippingApi
      .adminGet()
      .then((terms) => alive && load(terms))
      .catch(() => toast.error(c.loadFailed))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleGovernorate = (value) => {
    setForm((prev) => ({
      ...prev,
      governorates: prev.governorates.includes(value)
        ? prev.governorates.filter((item) => item !== value)
        : [...prev.governorates, value],
    }));
  };

  const save = async () => {
    setBusy(true);
    try {
      const terms = await shippingApi.adminSave({
        fee: form.fee === '' ? null : Number(form.fee),
        free_over: form.free_over === '' ? null : Number(form.free_over),
        no_free_shipping: form.no_free_shipping,
        days_min: form.days_min === '' ? null : Number(form.days_min),
        days_max: form.days_max === '' ? null : Number(form.days_max),
        governorates: form.governorates,
      });
      load(terms);
      toast.success(c.saved);
    } catch (error) {
      const detail = error?.response?.data?.detail;
      toast.error(typeof detail === 'string' ? detail : c.failed);
    } finally {
      setBusy(false);
    }
  };

  const missing = [];
  if (form.fee === '') missing.push(c.missFee);
  if (form.days_min === '' || form.days_max === '') missing.push(c.missDays);
  if (form.free_over === '' && !form.no_free_shipping) missing.push(c.missFree);
  if (form.governorates.length === 0) missing.push(c.missGov);

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-8 text-sm text-ink-soft">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" /> {c.title}
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-2xl font-extrabold text-ink">{c.title}</h1>
      <p className="mt-1 max-w-[46rem] text-sm text-ink-soft">{c.sub}</p>

      <p
        className={`mt-4 max-w-[46rem] rounded-xl border p-3 text-sm ${
          configured ? 'border-sprout/40 bg-sprout/10 text-ink' : 'border-clay/40 bg-clay/10 text-ink'
        }`}
        aria-live="polite"
      >
        {configured ? c.published : c.unpublished}
        {!configured && missing.length > 0 && (
          <span className="mt-1 block">{c.missing} {missing.join(lang === 'ar' ? '، ' : ', ')}.</span>
        )}
      </p>

      <div className="mt-6 grid max-w-[46rem] gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={label}>{c.fee}</span>
          <input className={field} inputMode="decimal" value={form.fee} onChange={(event) => set('fee', event.target.value)} />
        </label>
        <label className="block">
          <span className={label}>{c.freeOver}</span>
          <input
            className={field}
            inputMode="decimal"
            value={form.free_over}
            disabled={form.no_free_shipping}
            onChange={(event) => set('free_over', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
          <input
            type="checkbox"
            checked={form.no_free_shipping}
            onChange={(event) => set('no_free_shipping', event.target.checked)}
          />
          {c.noFree}
        </label>
        <label className="block">
          <span className={label}>{c.days} — {c.from}</span>
          <input className={field} inputMode="numeric" value={form.days_min} onChange={(event) => set('days_min', event.target.value)} />
        </label>
        <label className="block">
          <span className={label}>{c.days} — {c.to}</span>
          <input className={field} inputMode="numeric" value={form.days_max} onChange={(event) => set('days_max', event.target.value)} />
        </label>
      </div>

      <div className="mt-6 max-w-[46rem]">
        <div className="mb-2 flex items-center justify-between">
          <span className={label}>{c.where}</span>
          <span className="flex gap-3 text-xs">
            <button type="button" className="underline" onClick={() => set('governorates', EGYPT_GOVERNORATES.map((row) => row.value))}>
              {c.all}
            </button>
            <button type="button" className="underline" onClick={() => set('governorates', [])}>
              {c.none}
            </button>
          </span>
        </div>
        <div className="grid max-h-64 gap-1 overflow-y-auto rounded-xl border border-line p-3 sm:grid-cols-3">
          {EGYPT_GOVERNORATES.map((row) => (
            <label key={row.value} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.governorates.includes(row.value)}
                onChange={() => toggleGovernorate(row.value)}
              />
              {governorateLabel(row.value, lang)}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
          {c.save}
        </button>
        <span className="text-xs text-ink-soft">{c.hint}</span>
      </div>
    </div>
  );
};

export default AdminShipping;
