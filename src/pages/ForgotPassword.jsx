import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';

import { authApi } from '../api/authApi';
import { useLang } from '../context/LangContext';

const fieldClass =
  'w-full rounded-xl border border-field-line bg-page px-3 py-2.5 text-sm text-ink focus:border-primary';

/**
 * Password reset. The screen reports what the shop actually did, never what it
 * hoped to do: when no mailbox is connected the API answers "unavailable", and
 * this page tells the person to contact the shop instead of claiming a code was
 * sent. The same page is used whether or not the address has an account, so it
 * cannot be used to find out who is registered.
 */
const ForgotPassword = () => {
  const { t } = useLang();
  const [step, setStep] = useState('ask');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ask = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError(t('required_field'));
      return;
    }
    setBusy(true);
    try {
      const data = await authApi.requestPasswordReset(email.trim());
      setStep(data?.delivery ? 'code' : 'cannot');
    } catch (err) {
      setError(err?.response?.data?.detail || t('pw_reset_failed'));
    } finally {
      setBusy(false);
    }
  };

  const change = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError(t('pw_reset_short'));
      return;
    }
    if (password !== confirm) {
      setError(t('pw_reset_mismatch'));
      return;
    }
    setBusy(true);
    try {
      await authApi.confirmPasswordReset({ email: email.trim(), code, new_password: password });
      setStep('done');
    } catch (err) {
      setError(err?.response?.status === 429 ? t('pw_reset_too_many') : t('pw_reset_invalid'));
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
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink md:text-3xl">
          {t('pw_reset_title')}
        </h1>

        {step === 'ask' && (
          <>
            <p className="mt-1 text-sm text-ink-soft">{t('pw_reset_sub')}</p>
            <form onSubmit={ask} className="mt-6 space-y-4">
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-ink">{t('pw_reset_email')}</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={fieldClass}
                  autoComplete="email"
                  required
                />
              </label>
              {error && <p className="text-sm text-danger">{error}</p>}
              <button type="submit" disabled={busy} className="btn2 w-full justify-center">
                {busy ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {t('pw_reset_send')}
              </button>
            </form>
          </>
        )}

        {step === 'cannot' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-semibold text-ink">{t('pw_reset_cant_title')}</p>
            <p className="text-sm text-ink-soft">{t('pw_reset_cant_body')}</p>
            <Link to="/support" className="btn2 inline-flex">
              {t('pw_reset_contact')}
            </Link>
          </div>
        )}

        {step === 'code' && (
          <>
            <p className="mt-1 text-sm text-ink-soft">{t('pw_reset_sent_body')}</p>
            <form onSubmit={change} className="mt-6 space-y-4">
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-ink">{t('pw_reset_code')}</span>
                <input
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  className={`${fieldClass} text-center text-lg tracking-[0.4em]`}
                  autoComplete="one-time-code"
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-ink">{t('pw_reset_new')}</span>
                <span className="relative block">
                  <input
                    type={shown ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={`${fieldClass} pe-11`}
                    autoComplete="new-password"
                    required
                  />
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
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-ink">{t('pw_reset_confirm')}</span>
                <input
                  type={shown ? 'text' : 'password'}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  className={fieldClass}
                  autoComplete="new-password"
                  required
                />
              </label>
              {error && <p className="text-sm text-danger">{error}</p>}
              <button type="submit" disabled={busy || code.length !== 6} className="btn2 w-full justify-center">
                {busy ? <Loader2 size={18} className="animate-spin" /> : null}
                {t('pw_reset_change')}
              </button>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-semibold text-ink">{t('pw_reset_changed')}</p>
            <Link to="/login" className="btn2 inline-flex">
              {t('pg_back_login')}
            </Link>
          </div>
        )}

        {step !== 'done' && (
          <p className="mt-6 text-sm text-ink-soft">
            <Link to="/login" className="font-semibold text-primary">
              {t('pg_back_login')}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
