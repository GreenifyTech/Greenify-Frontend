import { useContext, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Sparkles, Stethoscope } from 'lucide-react';
import toast from 'react-hot-toast';

import { aiApi } from '../api/aiApi';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const confidenceTone = {
  high: 'bg-sprout/15 text-sprout',
  medium: 'bg-wheat text-on-wheat',
  low: 'bg-clay-soft text-clay',
};

const AiDoctor = () => {
  const { t, lang } = useLang();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [symptoms, setSymptoms] = useState(() => searchParams.get('symptoms') || '');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const suggestions = [t('suggestion_1'), t('suggestion_2'), t('suggestion_3'), t('suggestion_4'), t('suggestion_5')];

  const diagnose = async (event) => {
    event.preventDefault();
    if (symptoms.trim().length < 3) {
      toast.error(t('describe_symptoms_error'));
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const data = await aiApi.diagnose(symptoms.trim());
      setResult(data);
    } catch (error) {
      if (error && error.code === 'auth') {
        navigate('/login?reason=doctor');
      } else {
        toast.error(t('doctor_busy'));
      }
    } finally {
      setBusy(false);
    }
  };

  const pick = (text) => setSymptoms(text);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Stethoscope size={24} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{t('ai_doctor')}</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-soft">{t('ai_doctor_hero_subtitle')}</p>
        <p className="mt-1 text-xs text-ink-soft">{t('doctor_free_note')}</p>
      </header>

      {user ? (
      <form onSubmit={diagnose} className="mt-8 rounded-2xl border border-line bg-surface p-5">
        <label className="block">
          <span className="text-xs font-semibold text-ink-soft">{t('describe_symptoms')}</span>
          <textarea
            value={symptoms}
            onChange={(event) => setSymptoms(event.target.value)}
            maxLength={500}
            dir="auto"
            placeholder={t('doctor_placeholder')}
            className="mt-1 min-h-28 w-full rounded-xl border border-field-line bg-surface px-3 py-2 text-sm [unicode-bidi:plaintext]"
          />
        </label>
        <p className="mt-1 text-end text-[11px] text-ink-soft">{symptoms.length}/500</p>

        <div className="mt-3">
          <p className="text-xs font-semibold text-ink-soft">{t('quick_suggestions')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => pick(suggestion)}
                className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-primary hover:text-primary"
              >
                <bdi>{suggestion}</bdi>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
          {busy ? t('doctor_thinking') : t('get_diagnosis')}
        </button>
      </form>
      ) : (
        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 text-center">
          <h2 className="text-base font-bold">{t('doctor_signin_title')}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{t('doctor_signin_body')}</p>
          <Link
            to="/login?reason=doctor"
            state={{ from: { pathname: '/ai-doctor' } }}
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary hover:opacity-90"
          >
            {t('doctor_signin_cta')}
          </Link>
        </section>
      )}

      {result ? (
        <section className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">{t('diagnostic_report')}</h2>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${confidenceTone[result.confidence] || 'bg-surface-2 text-ink-soft'}`}>
              {t(`doctor_confidence_${result.confidence}`)}
            </span>
          </div>

          <p className="mt-3 font-display text-2xl font-bold" dir="auto">
            {lang === 'ar' && result.possible_disease_ar ? result.possible_disease_ar : result.possible_disease}
          </p>

          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-xl bg-surface-2 p-4">
              <p className="text-xs font-semibold text-ink-soft">{t('doctor_cause')}</p>
              <p className="mt-1 [unicode-bidi:plaintext]" dir="auto">
                {lang === 'ar' && result.cause_ar ? result.cause_ar : result.cause}
              </p>
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs font-semibold text-ink-soft">{t('doctor_treatment')}</p>
              <p className="mt-1 [unicode-bidi:plaintext]" dir="auto">
                {lang === 'ar' && result.treatment_ar ? result.treatment_ar : result.treatment}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-ink-soft [unicode-bidi:plaintext]" dir="auto">
            {lang === 'ar' && result.disclaimer_ar ? result.disclaimer_ar : result.disclaimer}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/plant-medicines"
              className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-primary hover:text-primary"
            >
              {t('doctor_shop_care')}
            </Link>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSymptoms('');
              }}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-soft hover:text-primary"
            >
              {t('doctor_again')}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default AiDoctor;
