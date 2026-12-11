import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Loader2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

import { reviewApi } from '../../api/reviewApi';
import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { btn } from '../ui/button';
import { display } from '../ui/type';

const StarPicker = ({ value, onChange, label }) => (
  <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
    {[1, 2, 3, 4, 5].map((step) => (
      <button
        key={step}

        type="button"

        role="radio"
        aria-checked={value === step}
        aria-label={`${step}`}
        onClick={() => onChange(step)}
        className="rounded p-0.5"
      >
        <Star size={20} className={step <= value ? 'fill-wheat text-wheat' : 'text-line'} aria-hidden="true" />
      </button>
    ))}
  </div>
);

const Stars = ({ value }) => (
  <span className="flex items-center gap-0.5" aria-hidden="true">

    {[1, 2, 3, 4, 5].map((step) => (
      <Star key={step} size={13} className={step <= Math.round(value) ? 'fill-wheat text-wheat' : 'text-line'} />

    ))}
  </span>
);

const ReviewsSection = ({ productId, onReviewed }) => {
  const { t, tCount, lang } = useLang();
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({ items: [], count: 0, average: 0 });
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    reviewApi

      .list(productId)
      .then((payload) => {
        setData(payload);
        const own = (payload.items || []).find((review) => review.mine);
        if (own) {
          setRating(own.rating);
          setTitle(own.title || '');
          setBody(own.body || '');
        }
      })
      .catch(() => toast.error(t('review_load_failed')))
      .finally(() => setLoading(false));

  }, [productId, t]);

  useEffect(() => {
    load();

  }, [load]);

  const mine = (data.items || []).find((review) => review.mine);

  const submit = async (event) => {
    event.preventDefault();
    if (!rating) {
      toast.error(t('review_pick_rating'));
      return;
    }
    setSaving(true);

    try {
      await reviewApi.submit(productId, { rating, title: title.trim() || null, body: body.trim() || null });
      toast.success(t('review_saved'));
      load();
      onReviewed?.();

    } catch (error) {
      toast.error(error?.response?.data?.detail || t('review_save_failed'));
    } finally {
      setSaving(false);
    }
  };

  const field = 'mt-1 w-full rounded-[4px] border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink';
  const dateFormat = (value) =>
    new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {

      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (

    <section className="mt-6 rounded-[6px] border border-line bg-surface p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className={display('s')}>{tCount('reviews_count', data.count)}</h2>
        {data.count > 0 && (
          <div className="flex items-center gap-2 text-[14px] text-muted">
            <Stars value={Number(data.average)} />
            <span className="font-semibold text-ink">{Number(data.average).toFixed(1)}</span>
          </div>
        )}

      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          <div className="skeleton h-16 rounded-[4px]" aria-hidden="true" />
          <div className="skeleton h-16 rounded-[4px]" aria-hidden="true" />
        </div>

      ) : (data.items || []).length === 0 ? (
        <p className="mt-3 text-[15px] leading-[1.6] text-muted">{t('review_first')}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.items.map((review) => (
            <li key={review.id} className="rounded-[4px] border border-line bg-surface-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-semibold text-ink">

                  <bdi>{review.author_name}</bdi>
                </span>
                <Stars value={review.rating} />
                {review.verified_purchase && (
                  <span className="inline-flex items-center gap-1 rounded-[2px] bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                    <BadgeCheck size={12} aria-hidden="true" />
                    {t('review_verified')}
                  </span>

                )}
                <span className="ms-auto text-[12px] text-muted">{dateFormat(review.created_at)}</span>
              </div>
              {review.title ? (
                <p className="mt-2 text-[14px] font-semibold text-ink">
                  <bdi>{review.title}</bdi>
                </p>

              ) : null}
              {review.body ? (
                <p className="mt-1 whitespace-pre-line text-[14px] leading-[1.6] text-muted">
                  <bdi>{review.body}</bdi>
                </p>
              ) : null}
            </li>
          ))}
        </ul>

      )}

      <div className="mt-4 border-t border-line pt-4">
        {user ? (
          <form onSubmit={submit}>
            <h3 className="text-[14px] font-semibold text-ink">{mine ? t('review_edit') : t('review_write')}</h3>

            <div className="mt-3">
              <StarPicker value={rating} onChange={setRating} label={t('review_your_rating')} />
            </div>
            <label className="mt-3 block">
              <span className="text-[12px] font-semibold text-muted">{t('review_title_label')}</span>
              <input className={field} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} dir="auto" />
            </label>
            <label className="mt-3 block">
              <span className="text-[12px] font-semibold text-muted">{t('review_body_label')}</span>
              <textarea

                className={`${field} min-h-24`}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={2000}
                dir="auto"

              />
            </label>
            <button type="submit" disabled={saving} className={`${btn('primary')} inline-flex mt-4 w-full`}>
              {saving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {saving ? t('review_saving') : t('review_submit')}
            </button>
          </form>
        ) : (
          <p className="text-[14px] leading-[1.6] text-muted">
            {t('review_login_to_write')}{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">

              {t('review_sign_in')}
            </Link>
          </p>
        )}

      </div>
    </section>
  );
};

export default ReviewsSection;
