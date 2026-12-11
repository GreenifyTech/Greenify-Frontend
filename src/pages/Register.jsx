import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Leaf, Loader2 } from 'lucide-react';

import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { EGYPT_GOVERNORATES, governorateLabel } from '../constants/egypt';

const fieldClass = 'w-full rounded-medium border border-field-line bg-page min-h-11 px-3 py-2.5 text-base text-ink sm:text-sm focus:border-primary';

const Register = () => {
  const { lang, t } = useLang();
  const { register, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm: '',
    phone: '',
    governorate: '',
    area: '',
  });
  const [submitting, setSubmitting] = useState(false);
  // One toggle for both password fields: hiding one while the other is shown is
  // how people mistype a confirmation.
  const [shown, setShown] = useState(false);
  const [shownConfirm, setShownConfirm] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || !form.password) {
      toast.error(t('required_field'));
      return;
    }
    if (form.password.length < 8) {
      toast.error(t('register_password_short'));
      return;
    }
    if (form.password !== form.confirm) {
      toast.error(t('pw_reset_mismatch'));
      return;
    }
    if (form.area.trim() && !form.governorate) {
      toast.error(t('choose_governorate'));
      return;
    }

    setSubmitting(true);
    try {
      const address = form.area.trim() ? `${form.governorate}, ${form.area.trim()}` : undefined;
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || undefined,
        address,
        // The governorate is asked for here, so it is sent here: the profile and
        // the checkout both read it, and an address string cannot be parsed back
        // into one reliably.
        governorate: form.governorate || undefined,
      });
      toast.success(t('register_created'));
      await login({ email: form.email.trim(), password: form.password });
      navigate('/products');
    } catch (err) {
      const detail = err?.response?.data?.detail;
      // A validator rejection arrives as a list of field errors, not a sentence.
      const fieldMessage = Array.isArray(detail)
        ? detail.map((row) => String(row?.msg || '').replace(/^Value error,\s*/, '')).filter(Boolean)[0]
        : null;
      toast.error(typeof detail === 'string' ? detail : fieldMessage || t('register_failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-page px-4 py-10">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-line bg-surface p-6 md:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Leaf size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink md:text-3xl">{t('register_title')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('register_sub')}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('register_full_name')}</span>
              <input value={form.full_name} onChange={update('full_name')} autoComplete="name" dir="auto" className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('register_email')}</span>
              <input type="email" value={form.email} onChange={update('email')} autoComplete="email" dir="ltr" className={fieldClass} />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('register_password')}</span>
              <span className="relative block">
                <input type={shown ? 'text' : 'password'} value={form.password} onChange={update('password')} autoComplete="new-password" dir="ltr" className={`${fieldClass} pe-11`} />
                <button
                  type="button"
                  onClick={() => setShown((value) => !value)}
                  aria-label={shown ? t('pw_hide') : t('pw_show')}
                  aria-pressed={shown}
                  className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-soft hover:text-ink"
                >
                  {shown ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              {/* The hint belongs to the field it describes, not to the row below it. */}
              <span className="mt-1 block text-xs font-normal text-ink-soft">{t('register_password_short')}</span>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('pw_confirm')}</span>
              <span className="relative block">
                <input type={shownConfirm ? 'text' : 'password'} value={form.confirm} onChange={update('confirm')} autoComplete="new-password" dir="ltr" className={`${fieldClass} pe-11`} />
                <button
                  type="button"
                  onClick={() => setShownConfirm((value) => !value)}
                  aria-label={shownConfirm ? t('pw_hide') : t('pw_show')}
                  aria-pressed={shownConfirm}
                  className="absolute end-1 top-1/2 -translate-y-1/2 rounded-lg p-2.5 text-ink-soft hover:text-ink"
                >
                  {shownConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('register_phone')}</span>
              <input value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" className={fieldClass} />
            </label>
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
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block font-medium text-ink">{t('area')}</span>
              <input value={form.area} onChange={update('area')} autoComplete="street-address" dir="auto" className={fieldClass} />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? t('register_creating') : t('register_submit')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {t('register_have_account')}{' '}
          <Link to="/login" className="font-semibold text-primary">{t('register_sign_in')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
