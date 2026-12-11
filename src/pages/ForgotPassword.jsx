import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';

import { authApi } from '../api/authApi';
import { useLang } from '../context/LangContext';
import { btn } from '../components/ui/button';

const fieldClass =
  'w-full rounded-medium border border-field-line bg-page min-h-11 px-3 py-2 text-base text-ink sm:text-sm focus:border-primary';

/**
 * Password reset. The screen reports which of three things the shop did, never
 * what it hoped to do: a code went out, the address has no account, or the shop
 * cannot send mail at the moment. Each needs a different next step, so the page
 * repeats the API's answer instead of guessing. Telling "no account" apart from

 * "code sent" does reveal whether an address is registered; the owner accepted
 * that trade for a shop this size because a dead end is worse than the leak.
 */
const ForgotPassword = () => {
  const { t } = useLang();
  const [step, setStep] = useState('ask');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [shown, setShown] = useState(false);
  const [shownConfirm, setShownConfirm] = useState(false);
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
      // The API says which of the three things happened. The screen repeats it
      // rather than guessing, because "we cannot send" and "no account here"
      // need different next steps and used to read the same.
      if (data?.status === 'sent') setStep('code');
      else if (data?.status === 'no_account') setStep('no_account');
      else setStep('cannot');
    } catch (err) {

      // A validation error answers with a list of objects, which would crash the
      // page if rendered as a child. Only a plain sentence is shown.
      const detail = err?.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : t('pw_reset_failed'));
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
              <button type="submit" disabled={busy} className={`${btn('secondary')} inline-flex w-full`}>
                {busy ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {t('pw_reset_send')}
              </button>
            </form>
          </>
        )}

        {step === 'no_account' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-semibold text-ink">{t('pw_reset_no_account_title')}</p>
            <p className="text-sm text-ink-soft">{t('pw_reset_no_account_body')}</p>
            <Link to="/register" className={`${btn('secondary')} inline-flex`}>
              {t('pw_reset_no_account_cta')}
            </Link>
          </div>
        )}

        {step === 'cannot' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-semibold text-ink">{t('pw_reset_cant_title')}</p>
            <p className="text-sm text-ink-soft">{t('pw_reset_cant_body')}</p>
            <Link to="/support" className={`${btn('secondary')} inline-flex`}>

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
                <span className="relative block">
                  <input

                    type={shownConfirm ? 'text' : 'password'}
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    className={`${fieldClass} pe-11`}
                    autoComplete="new-password"
                    required
                  />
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
              {error && <p className="text-sm text-danger">{error}</p>}
              <button type="submit" disabled={busy || code.length !== 6} className={`${btn('secondary')} inline-flex w-full`}>
                {busy ? <Loader2 size={18} className="animate-spin" /> : null}
                {t('pw_reset_change')}
              </button>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-semibold text-ink">{t('pw_reset_changed')}</p>
            <Link to="/login" className={`${btn('secondary')} inline-flex`}>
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
