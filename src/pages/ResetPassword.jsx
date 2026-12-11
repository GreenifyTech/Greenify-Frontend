import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { authApi } from '../api/authApi';
import { useLang } from '../context/LangContext';
import { btn } from '../components/ui/button';

const fieldClass =
  'w-full rounded-medium border border-field-line bg-page min-h-11 px-3 py-2 text-base text-ink sm:text-sm focus:border-primary';

/* The page a reset email points at. The link carries the address and the code
   the shop mailed, so the customer types one thing (a new password) instead of
   copying a code back into a form she already left. Both are read from the
   query string; a link with no code still works, it just asks for the code. */
const COPY = {
  en: {
    title: 'Choose a new password',
    sub: 'Pick a password you have not used here before. Eight characters or more.',
    email: 'Email',
    code: 'Code from the email',
    password: 'New password',
    confirm: 'Repeat the new password',
    submit: 'Save the new password',
    missing: 'This link is missing its code. Paste the code from the email below.',
    short: 'Use at least 8 characters.',
    mismatch: 'The two passwords are not the same.',
    invalid: 'That code is wrong or has expired. Ask for a new one.',
    tooMany: 'Too many attempts. Wait a minute and try again.',
    done: 'Password changed. Sign in with the new one.',
    back: 'Back to sign in',

    needLink: 'Need a new code?',
  },
  ar: {
    title: 'اختار كلمة سر جديدة',
    sub: 'اختار كلمة سر ما استخدمتهاش هنا قبل كده. 8 حروف على الأقل.',
    email: 'البريد الإلكتروني',
    code: 'الكود اللي في الإيميل',
    password: 'كلمة السر الجديدة',
    confirm: 'أعد كتابة كلمة السر الجديدة',
    submit: 'احفظ كلمة السر الجديدة',
    missing: 'اللينك ناقصه الكود. الصق الكود اللي في الإيميل تحت.',
    short: 'استخدم 8 حروف على الأقل.',
    mismatch: 'كلمتين السر مش زي بعض.',
    invalid: 'الكود غلط أو انتهت صلاحيته. اطلب كود جديد.',
    tooMany: 'محاولات كتير. استنى دقيقة وجرّب تاني.',
    done: 'كلمة السر اتغيرت. سجّل الدخول بالجديدة.',
    back: 'رجوع لتسجيل الدخول',
    needLink: 'محتاج كود جديد؟',
  },
};

const ResetPassword = () => {
  const { lang } = useLang();
  const copy = COPY[lang === 'ar' ? 'ar' : 'en'];
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(params.get('email') || '');
  // A link from the shop carries an opaque token. An older link may carry six
  // digits instead; both are accepted, and each goes to its own endpoint.
  const [token] = useState(params.get('token') || '');
  const [code, setCode] = useState(params.get('code') || '');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!token && (!email.trim() || !code.trim())) {
      setError(copy.missing);
      return;
    }
    if (password.length < 8) {
      setError(copy.short);
      return;
    }
    if (password !== confirm) {
      setError(copy.mismatch);
      return;
    }
    setBusy(true);
    try {
      if (token) {
        await authApi.confirmPasswordResetToken({ token, new_password: password });
      } else {
        await authApi.confirmPasswordReset({
          email: email.trim(),
          code: code.trim(),
          new_password: password,
        });
      }

      toast.success(copy.done);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.status === 429 ? copy.tooMany : copy.invalid);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-page px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 md:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <KeyRound size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink md:text-3xl">{copy.title}</h1>
        <p className="mt-1 text-sm text-ink-soft">{copy.sub}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {!token && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{copy.email}</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={fieldClass}
              autoComplete="email"
              dir="ltr"
            />
          </label>
          )}

          {!token && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{copy.code}</span>
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className={fieldClass}
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
            />
          </label>
          )}

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{copy.password}</span>
            <span className="relative block">
              <input
                type={shown ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={fieldClass}
                autoComplete="new-password"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShown((value) => !value)}
                aria-label={copy.password}
                className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-ink-soft"
              >

                {shown ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{copy.confirm}</span>
            <input
              type={shown ? 'text' : 'password'}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className={fieldClass}
              autoComplete="new-password"
              dir="ltr"
            />
          </label>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button type="submit" disabled={busy} className={`${btn('secondary')} inline-flex w-full`}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />}
            {copy.submit}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link to="/login" className="font-semibold text-primary hover:underline">
            {copy.back}
          </Link>
          <Link to="/forgot-password" className="text-ink-soft hover:text-primary">
            {copy.needLink}
          </Link>

        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
