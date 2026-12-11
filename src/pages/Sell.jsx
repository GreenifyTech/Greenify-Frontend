import { useContext, useEffect, useState } from 'react';
import { BadgeCheck, Clock, Loader2, PencilLine, Store, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { sellerApi } from '../api/sellerApi';

const COPY = {
  en: {
    title: 'Sell on Greenify',
    sub: 'A shop for nurseries, seed houses and tool makers. Tell us what you sell and an admin opens your shop.',
    shop: 'Shop name',
    shop_ph: 'Sakha Nursery',
    governorate: 'Governorate',
    governorate_ph: 'Gharbia',
    phone: 'Mobile number',
    phone_ph: '01xxxxxxxxx',
    sells: 'What you sell',
    sells_ph: 'Pots, seed trays, hand tools...',
    submit: 'Send the application',
    saving: 'Sending...',
    sent: 'Application sent.',
    failed: 'Could not send the application. Try again.',
    required: 'Fill in every field.',
    pending_title: 'Your application is with the admins',
    pending_body: 'The answer shows up here. Nothing else is needed from you now.',
    edit: 'Change the details',
    approved_title: 'Your shop is open',
    approved_body: 'Sign in again to open the seller dashboard.',
    open: 'Go to the dashboard',
    signin_again: 'Sign in again',
    rejected_title: 'The application was turned down',
    rejected_reason: 'The reason',
    again: 'Apply again',
    need_account: 'You need an account before you can apply.',
    signin: 'Sign in',
    or: 'or',
    create: 'create one',
    summary: 'What you sent',
  },
  ar: {
    title: 'بِع على Greenify',
    sub: 'متجر للمشاتل ومحلات البذور وأدوات الزراعة. أخبرنا بما تبيعه ويفتح الأدمن متجرك.',
    shop: 'اسم المتجر',
    shop_ph: 'مشتل سخا',
    governorate: 'المحافظة',
    governorate_ph: 'الغربية',
    phone: 'رقم الموبايل',
    phone_ph: '01xxxxxxxxx',
    sells: 'ما الذي تبيعه',
    sells_ph: 'أصص، صواني بذور، أدوات يدوية...',
    submit: 'إرسال الطلب',
    saving: 'جارٍ الإرسال...',
    sent: 'تم إرسال الطلب.',
    failed: 'تعذّر إرسال الطلب. جرّب مرة أخرى.',
    required: 'املأ كل الحقول.',
    pending_title: 'طلبك مع الإدارة',
    pending_body: 'الرد يظهر هنا. لا شيء مطلوب منك الآن.',
    edit: 'تعديل البيانات',
    approved_title: 'متجرك مفتوح',
    approved_body: 'سجّل الدخول من جديد لتفتح لوحة البائع.',
    open: 'إلى لوحة البائع',
    signin_again: 'تسجيل الدخول من جديد',
    rejected_title: 'تم رفض الطلب',
    rejected_reason: 'السبب',
    again: 'تقديم طلب جديد',
    need_account: 'تحتاج حسابًا أولًا حتى تقدّم الطلب.',
    signin: 'تسجيل الدخول',
    or: 'أو',
    create: 'أنشئ حسابًا',
    summary: 'ما أرسلته',
  },
};

const field =
  'w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none transition-colors focus:border-primary';
const label = 'mb-1 block text-xs font-semibold text-ink-soft';

const emptyForm = { shop_name: '', governorate: '', phone: '', sells: '' };

const Sell = () => {
  const { lang } = useLang();
  const { user, loading, logout } = useContext(AuthContext);
  const copy = COPY[lang === 'ar' ? 'ar' : 'en'];

  const [application, setApplication] = useState(null);
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!user) {
      setChecking(false);
      return () => {
        alive = false;
      };
    }
    sellerApi
      .getApplication()
      .then((data) => {
        if (!alive) return;
        setApplication(data || null);
        if (data) {
          setForm({
            shop_name: data.shop_name || '',
            governorate: data.governorate || '',
            phone: data.phone || '',
            sells: data.sells || '',
          });
        }
      })
      .catch(() => {
        if (alive) setApplication(null);
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const update = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.shop_name.trim() || !form.governorate.trim() || !form.phone.trim() || !form.sells.trim()) {
      toast.error(copy.required);
      return;
    }
    setSaving(true);
    try {
      const saved = await sellerApi.applyToSell({
        shop_name: form.shop_name.trim(),
        governorate: form.governorate.trim(),
        phone: form.phone.trim(),
        sells: form.sells.trim(),
      });
      setApplication(saved);
      setEditing(false);
      toast.success(copy.sent);
    } catch (error) {
      toast.error(error?.response?.data?.detail || copy.failed);
    } finally {
      setSaving(false);
    }
  };

  if (loading || checking) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(48px,7vw,80px)]">
        <div className="skeleton h-8 w-56 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-64 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  const header = (
    <header>
      <h1 className="text-3xl font-extrabold">{copy.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{copy.sub}</p>
    </header>
  );

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,5vw,48px)]">
        {header}
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <p className="text-sm text-ink">{copy.need_account}</p>
          <p className="mt-3 text-sm">
            <Link to="/login" className="font-semibold text-primary underline">
              {copy.signin}
            </Link>{' '}
            <span className="text-ink-soft">{copy.or}</span>{' '}
            <Link to="/register" className="font-semibold text-primary underline">
              {copy.create}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const alreadySeller = user.role === 'seller' || user.is_admin;
  const showForm = !application || editing || application.status === 'rejected';

  return (
    <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,5vw,48px)]">
      {header}

      {alreadySeller ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-sprout">
            <BadgeCheck size={18} aria-hidden="true" />
            {copy.approved_title}
          </p>
          <Link
            to="/seller"
            className="mt-4 inline-flex rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary"
          >
            {copy.open}
          </Link>
        </div>
      ) : null}

      {application && application.status === 'pending' && !editing ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Clock size={18} aria-hidden="true" />
            {copy.pending_title}
          </p>
          <p className="mt-1 text-sm text-ink-soft">{copy.pending_body}</p>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className={label}>{copy.shop}</dt>
              <dd className="text-ink">{application.shop_name}</dd>
            </div>
            <div>
              <dt className={label}>{copy.governorate}</dt>
              <dd className="text-ink">{application.governorate}</dd>
            </div>
            <div>
              <dt className={label}>{copy.phone}</dt>
              <dd className="text-ink" dir="ltr">
                {application.phone}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className={label}>{copy.sells}</dt>
              <dd className="text-ink">{application.sells}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-medium border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
          >
            <PencilLine size={15} aria-hidden="true" />
            {copy.edit}
          </button>
        </div>
      ) : null}

      {application && application.status === 'approved' ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-sprout">
            <BadgeCheck size={18} aria-hidden="true" />
            {copy.approved_title}
          </p>
          <p className="mt-1 text-sm text-ink-soft">{copy.approved_body}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-4 inline-flex rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary"
          >
            {copy.signin_again}
          </button>
        </div>
      ) : null}

      {application && application.status === 'rejected' && !editing ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-clay">
            <XCircle size={18} aria-hidden="true" />
            {copy.rejected_title}
          </p>
          {application.reason ? (
            <p className="mt-2 text-sm text-ink">
              <span className="font-semibold">{copy.rejected_reason}: </span>
              {application.reason}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-4 inline-flex rounded-medium border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
          >
            {copy.again}
          </button>
        </div>
      ) : null}

      {showForm ? (
        <form onSubmit={submit} className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Store size={18} aria-hidden="true" />
            {copy.title}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={label}>{copy.shop}</span>
              <input
                className={field}
                value={form.shop_name}
                onChange={update('shop_name')}
                placeholder={copy.shop_ph}
              />
            </label>
            <label className="block">
              <span className={label}>{copy.governorate}</span>
              <input
                className={field}
                value={form.governorate}
                onChange={update('governorate')}
                placeholder={copy.governorate_ph}
              />
            </label>
            <label className="block">
              <span className={label}>{copy.phone}</span>
              <input
                className={field}
                value={form.phone}
                onChange={update('phone')}
                placeholder={copy.phone_ph}
                dir="ltr"
                inputMode="tel"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className={label}>{copy.sells}</span>
              <textarea
                className={`${field} min-h-24`}
                value={form.sells}
                onChange={update('sells')}
                placeholder={copy.sells_ph}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
            {saving ? copy.saving : copy.submit}
          </button>
        </form>
      ) : null}
    </div>
  );
};

export default Sell;
