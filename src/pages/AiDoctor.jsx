import { useContext, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, Check, ImagePlus, Loader2, ShoppingCart, Sparkles, Stethoscope, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { aiApi } from '../api/aiApi';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';

const confidenceTone = {
  high: 'bg-sprout/15 text-sprout',
  medium: 'bg-wheat text-on-wheat',
  low: 'bg-clay-soft text-clay',
};

const COPY = {
  en: {
    photo_label: 'A photo of the plant',
    photo_hint: 'Optional, and the fastest way to an answer. Daylight, the affected leaves in focus, one plant per photo.',
    photo_choose: 'Add a photo',
    photo_remove: 'Remove the photo',
    duration_label: 'How long has it been like this?',
    duration_ph: 'A few days, two weeks, since the summer...',
    product_title: 'What the shop has for this',
    product_add: 'Add to cart',
    product_added: 'Added to your cart',
    out_of_stock: 'Out of stock right now',
    followup_title: 'Tell me these and I can be more exact',
    answer_photo: 'Read from your photo',
    answer_text: 'From what you wrote',
    ask_again: 'Ask about this again',
  },
  ar: {
    photo_label: 'صورة النبات',
    photo_hint: 'اختيارية، وأسرع طريق لإجابة. ضوء النهار، والأوراق المصابة في التركيز، ونبات واحد في الصورة.',
    photo_choose: 'أضف صورة',
    photo_remove: 'إزالة الصورة',
    duration_label: 'منذ متى وهي هكذا؟',
    duration_ph: 'أيام قليلة، أسبوعان، من الصيف...',
    product_title: 'ما يوجد في المتجر لهذه الحالة',
    product_add: 'أضف إلى السلة',
    product_added: 'تمت الإضافة إلى سلتك',
    out_of_stock: 'غير متوفر الآن',
    followup_title: 'أخبرني بهذه وأكون أدق',
    answer_photo: 'مقروءة من صورتك',
    answer_text: 'من كلامك',
    ask_again: 'اسأل عن هذا مرة أخرى',
  },
};

const AiDoctor = () => {
  const { t, lang } = useLang();
  const { user } = useContext(AuthContext);
  const { addItem } = useContext(CartContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const copy = COPY[lang === 'ar' ? 'ar' : 'en'];

  const [symptoms, setSymptoms] = useState(() => searchParams.get('symptoms') || '');
  const [duration, setDuration] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [result, setResult] = useState(null);
  // Why the last ask failed, in the shop's words, plus a way back.
  const [failure, setFailure] = useState('');
  const fileRef = useRef(null);

  const suggestions = [t('suggestion_1'), t('suggestion_2'), t('suggestion_3'), t('suggestion_4'), t('suggestion_5')];

  const choosePhoto = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(t('doctor_photo_only'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('doctor_photo_big'));
      return;
    }
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(file);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(null);
    setPhotoUrl('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const diagnose = async (event) => {
    event.preventDefault();
    if (symptoms.trim().length < 3) {
      toast.error(t('describe_symptoms_error'));
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      let data;
      if (photo) {
        const body = new FormData();
        body.append('photo', photo);
        body.append('description', symptoms.trim());
        body.append('duration', duration.trim());
        body.append('lang', lang === 'ar' ? 'ar' : 'en');
        data = await aiApi.diagnosePhoto(body);
      } else {
        data = await aiApi.diagnose(symptoms.trim());
      }
      setResult(data);
    } catch (error) {
      if (error && error.code === 'auth') {
        navigate('/login?reason=doctor');
      } else {
        // The raw reason is for us, in the console. The screen gets a sentence a
        // person would say, and a way to try again.
        console.warn('[doctor] request failed', error);
        const status = error && error.response ? error.response.status : 0;
        const busy = status === 429;
        setFailure(busy ? 'busy' : 'offline');
        toast.error(busy ? t('doctor_busy') : t('doctor_offline'));
      }
    } finally {
      setBusy(false);
    }
  };

  const pick = (text) => setSymptoms(text);

  const addProduct = async (product) => {
    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast.success(copy.product_added);
    } catch {
      toast.error(t('doctor_busy'));
    } finally {
      setAdding(false);
    }
  };

  const answer = result?.answer || '';
  const disease = lang === 'ar' && result?.possible_disease_ar ? result.possible_disease_ar : result?.possible_disease;
  const cause = lang === 'ar' && result?.cause_ar ? result.cause_ar : result?.cause;
  const treatment = lang === 'ar' && result?.treatment_ar ? result.treatment_ar : result?.treatment;
  const disclaimer = lang === 'ar' && result?.disclaimer_ar ? result.disclaimer_ar : result?.disclaimer;
  const product = result?.product || null;

  return (
    <div className="mx-auto max-w-4xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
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

          {failure && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[14px] leading-[1.5] text-ink">
              <span className="min-w-0 flex-1">
                {failure === 'busy' ? t('doctor_busy') : t('doctor_offline')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFailure('');
                  diagnose({ preventDefault() {} });
                }}
                className="shrink-0 rounded-lg border-2 border-ink px-3 py-1.5 text-[13px] font-bold text-ink hover:bg-primary hover:text-on-primary"
              >
                {t('doctor_retry')}
              </button>
            </div>
          )}
          <label className="block">
            <span className="text-xs font-semibold text-ink-soft">{t('describe_symptoms')}</span>
            <textarea
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value)}
              maxLength={500}
              dir="auto"
              placeholder={t('doctor_placeholder')}
              className="mt-1 min-h-28 w-full rounded-medium border border-field-line bg-surface px-3 py-2 text-base sm:text-sm [unicode-bidi:plaintext]"
            />
          </label>
          <p className="mt-1 text-end text-[11px] text-ink-soft">{symptoms.length}/500</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="text-xs font-semibold text-ink-soft">{copy.photo_label}</span>
              <div className="mt-1 flex items-center gap-3">
                {photoUrl ? (
                  <img src={photoUrl} alt="" className="h-14 w-14 rounded-xl border border-line object-cover" />
                ) : null}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-medium border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
                >
                  {photoUrl ? <Camera size={16} aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
                  {copy.photo_choose}
                </button>
                {photoUrl ? (
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label={copy.photo_remove}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-medium border border-line text-ink-soft hover:border-clay hover:text-clay"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                ) : null}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="sr-only"
                  onChange={choosePhoto}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">{copy.photo_hint}</p>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-ink-soft">{copy.duration_label}</span>
              <input
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                maxLength={80}
                dir="auto"
                placeholder={copy.duration_ph}
                className="mt-1 w-full rounded-medium border border-field-line bg-surface px-3 py-2 text-base sm:text-sm [unicode-bidi:plaintext]"
              />
            </label>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-ink-soft">{t('quick_suggestions')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => pick(suggestion)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 py-1.5 text-xs text-ink-soft transition-colors hover:border-primary hover:text-primary"
                >
                  <bdi>{suggestion}</bdi>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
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
            className="mt-4 inline-flex items-center justify-center rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary hover:opacity-90"
          >
            {t('doctor_signin_cta')}
          </Link>
        </section>
      )}

      {result && result.source === 'greeting' ? (
        <section className="mt-6 flex justify-start">
          <p
            dir="auto"
            className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink [unicode-bidi:plaintext]"
          >
            {result.answer}
          </p>
        </section>
      ) : result ? (
        <section className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">{t('diagnostic_report')}</h2>
            <div className="flex items-center gap-2">
              {result.photo_read ? (
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {copy.answer_photo}
                </span>
              ) : result.source === 'rules' || result.source === 'model' ? (
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
                  {copy.answer_text}
                </span>
              ) : null}
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${confidenceTone[result.confidence] || 'bg-surface-2 text-ink-soft'}`}>
                {t(`doctor_confidence_${result.confidence}`)}
              </span>
            </div>
          </div>

          {answer ? (
            <p className="mt-3 text-sm leading-relaxed text-ink [unicode-bidi:plaintext]" dir="auto">
              {answer}
            </p>
          ) : null}

          {disease ? (
            <p className="mt-3 font-display text-2xl font-bold" dir="auto">
              {disease}
            </p>
          ) : null}

          <div className="mt-4 space-y-3 text-sm">
            {cause ? (
              <div className="rounded-xl bg-surface-2 p-4">
                <p className="text-xs font-semibold text-ink-soft">{t('doctor_cause')}</p>
                <p className="mt-1 [unicode-bidi:plaintext]" dir="auto">
                  {cause}
                </p>
              </div>
            ) : null}
            {treatment ? (
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs font-semibold text-ink-soft">{t('doctor_treatment')}</p>
                <p className="mt-1 [unicode-bidi:plaintext]" dir="auto">
                  {treatment}
                </p>
              </div>
            ) : null}
          </div>

          {result.follow_up && result.follow_up.length ? (
            <div className="mt-4 rounded-xl border border-dashed border-line p-4">
              <p className="text-xs font-semibold text-ink-soft">{copy.followup_title}</p>
              <ul className="mt-2 space-y-1 text-sm" dir="auto">
                {result.follow_up.map((item) => (
                  <li key={item} className="[unicode-bidi:plaintext]">
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  const extra = result.follow_up.join(' ');
                  setSymptoms((current) => (current ? current + ' ' + extra : extra));
                  setResult(null);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-medium border border-line px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
              >
                <Check size={14} aria-hidden="true" />
                {copy.ask_again}
              </button>
            </div>
          ) : null}

          {product ? (
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-line p-4">
              {product.image_url ? (
                <img src={product.image_url} alt="" className="h-16 w-16 rounded-lg border border-line object-cover" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ink-soft">{copy.product_title}</p>
                <p className="mt-0.5 font-semibold" dir="auto">
                  {lang === 'ar' && product.name_ar ? product.name_ar : product.name}
                </p>
                <p className="text-sm text-ink-soft">{formatPrice(product.price, lang)}</p>
                {product.usage ? (
                  <p className="mt-1 text-xs text-ink-soft [unicode-bidi:plaintext]" dir="auto">
                    {product.usage}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => addProduct(product)}
                disabled={adding || product.stock <= 0}
                className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-50"
              >
                {adding ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ShoppingCart size={15} aria-hidden="true" />}
                {product.stock > 0 ? copy.product_add : copy.out_of_stock}
              </button>
            </div>
          ) : null}

          {disclaimer ? (
            <p className="mt-4 text-xs text-ink-soft [unicode-bidi:plaintext]" dir="auto">
              {disclaimer}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/plant-medicines"
              className="rounded-medium border border-line px-4 py-2.5 text-sm font-semibold hover:border-primary hover:text-primary"
            >
              {t('doctor_shop_care')}
            </Link>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSymptoms('');
                setDuration('');
                clearPhoto();
              }}
              className="rounded-medium px-4 py-2.5 text-sm font-semibold text-ink-soft hover:text-primary"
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
