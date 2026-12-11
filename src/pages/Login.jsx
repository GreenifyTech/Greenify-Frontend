import { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Leaf, Loader2 } from 'lucide-react';

import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const fieldClass = 'w-full rounded-medium border border-field-line bg-page min-h-11 px-3 py-2 text-base text-ink sm:text-sm focus:border-primary';

const Login = () => {
  const { t, lang } = useLang();
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [shown, setShown] = useState(false);

  const from = location.state?.from?.pathname || '/products';
  const reason = new URLSearchParams(location.search).get('reason');
  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error(t('required_field'));
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: form.email.trim(), password: form.password });
      toast.success(t('login_welcome'));
      if (data?.user?.is_admin) {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      // A blocked sign-in is not a wrong password: it says how long to wait,
      // in the page's own language, instead of the API's English sentence.
      if (status === 429) {
        const wait = Number(err?.response?.headers?.['retry-after']);
        const seconds = Number.isFinite(wait) && wait > 0 ? Math.ceil(wait) : 60;
        toast.error(
          lang === 'ar'
            ? `محاولات دخول كتير. استنى ${seconds} ثانية وجرّب تاني.`
            : `Too many sign-in attempts. Wait ${seconds} seconds and try again.`
        );
      } else {
        toast.error(typeof detail === 'string' ? detail : t('login_failed'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-page px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 md:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Leaf size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink md:text-3xl">{t('login_title')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('login_sub')}</p>
        {reason === 'doctor' && (
          <p className="mt-3 rounded-medium border border-line bg-page px-3 py-2 text-base sm:text-sm text-ink">
            {t('login_doctor_reason')}
          </p>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('login_email')}</span>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              autoComplete="email"
              dir="ltr"
              className={fieldClass}
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 flex items-center justify-between">
              <span className="font-medium text-ink">{t('login_password')}</span>
              <Link to="/forgot-password" className="text-xs font-semibold text-primary">{t('login_forgot')}</Link>
            </span>
            <span className="relative block">
              <input
                type={shown ? 'text' : 'password'}
                value={form.password}
                onChange={update('password')}
                autoComplete="current-password"
                dir="ltr"
                className={`${fieldClass} pe-11`}
              />
              <button
                type="button"
                onClick={() => setShown((value) => !value)}
                aria-label={shown ? t('pw_hide') : t('pw_show')}
                aria-pressed={shown}
                className="absolute end-1 top-1/2 -translate-y-1/2 rounded-lg p-2.5 text-ink-soft hover:text-ink"
              >
                {shown ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? t('login_signing_in') : t('login_submit')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {t('login_no_account')}{' '}
          <Link to="/register" className="font-semibold text-primary">{t('login_create_account')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
