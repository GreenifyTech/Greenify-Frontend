import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Loader2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

import { reviewApi } from '../../api/reviewApi';
import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';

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

  const field = 'mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm';
  const dateFormat = (value) =>
    new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <section className="mt-12 border-t border-line pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold">{tCount('reviews_count', data.count)}</h2>
        {data.count > 0 && (
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <Stars value={Number(data.average)} />
            <span className="font-semibold text-ink">{Number(data.average).toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          {loading ? (
            <div className="space-y-3">
              <div className="skeleton h-20 rounded-xl" aria-hidden="true" />
              <div className="skeleton h-20 rounded-xl" aria-hidden="true" />
            </div>
          ) : (data.items || []).length === 0 ? (
            <p className="text-sm text-ink-soft">{t('review_first')}</p>
          ) : (
            <ul className="space-y-4">
              {data.items.map((review) => (
                <li key={review.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      <bdi>{review.author_name}</bdi>
                    </span>
                    <Stars value={review.rating} />
                    {review.verified_purchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sprout/15 px-2 py-0.5 text-[11px] font-semibold text-sprout">
                        <BadgeCheck size={12} aria-hidden="true" />
                        {t('review_verified')}
                      </span>
                    )}
                    <span className="ms-auto text-xs text-ink-soft">{dateFormat(review.created_at)}</span>
                  </div>
                  {review.title ? (
                    <p className="mt-2 text-sm font-semibold">
                      <bdi>{review.title}</bdi>
                    </p>
                  ) : null}
                  {review.body ? (
                    <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">
                      <bdi>{review.body}</bdi>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {user ? (
            <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="text-sm font-bold">{mine ? t('review_edit') : t('review_write')}</h3>
              <div className="mt-3">
                <StarPicker value={rating} onChange={setRating} label={t('review_your_rating')} />
              </div>
              <label className="mt-3 block">
                <span className="text-xs font-semibold text-ink-soft">{t('review_title_label')}</span>
                <input className={field} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} dir="auto" />
              </label>
              <label className="mt-3 block">
                <span className="text-xs font-semibold text-ink-soft">{t('review_body_label')}</span>
                <textarea
                  className={`${field} min-h-24`}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  maxLength={2000}
                  dir="auto"
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                {saving ? t('review_saving') : t('review_submit')}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-4 text-sm text-ink-soft">
              {t('review_login_to_write')}{' '}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                {t('review_sign_in')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
