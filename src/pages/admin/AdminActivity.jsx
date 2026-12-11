import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';

const ENTITIES = ['product', 'order', 'user', 'review', 'bouquet', 'ticket', 'category', 'knowledge'];
// The kinds of change the log actually records, in the order a reader looks for
// them: something appeared, something was edited, something changed state.
const ACTIONS = ['create', 'update', 'status', 'role', 'activate', 'deactivate', 'delete'];

const TONE = {
  create: 'bg-primary/10 text-primary border-primary/30',
  update: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  delete: 'bg-red-500/10 text-red-500 border-red-500/30',
  status: 'bg-primary-soft text-primary border-line',
  role: 'bg-primary-soft text-primary border-line',
  activate: 'bg-primary/10 text-primary border-primary/30',
  deactivate: 'bg-red-500/10 text-red-500 border-red-500/30',
};

const locale = (lang) => (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');

/* The day a change happened, as a heading over its rows. */
const dayLabel = (value, lang) =>
  new Date(value).toLocaleDateString(locale(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/* The clock time, because the heading above already carries the date. */
const timeLabel = (value, lang) =>
  new Date(value).toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit' });

const dayKey = (value) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const AdminActivity = () => {
  const { t, lang } = useLang();
  const [rows, setRows] = useState([]);
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getActivity({
        entity_type: entity || undefined,
        action: action || undefined,
        date_from: from || undefined,
        date_to: to || undefined,
        q: query || undefined,
      })
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(() => toast.error(t('act_failed')))
      .finally(() => setLoading(false));
  }, [entity, action, from, to, query, t]);

  useEffect(load, [load]);

  // A start after the end would return nothing and read as an empty log, so the
  // two dates swap instead of lying.
  useEffect(() => {
    if (from && to && from > to) {
      setFrom(to);
      setTo(from);
    }
  }, [from, to]);

  const grouped = useMemo(() => {
    const out = [];
    rows.forEach((row) => {
      const key = dayKey(row.created_at);
      const last = out[out.length - 1];
      if (last && last.key === key) last.rows.push(row);
      else out.push({ key, day: row.created_at, rows: [row] });
    });
    return out;
  }, [rows]);

  const filtering = Boolean(entity || action || from || to || query);

  // The server stores the subject and the new value, not a sentence, so the
  // same line reads correctly in English and in Arabic.
  // A Latin product name inside an Arabic sentence reorders without an isolate,
  // so every value that can be Latin is wrapped in first-strong-isolate marks.
  const isolate = (value) => (value ? `\u2068${value}\u2069` : value);

  const sentence = (row) => {
    if (!row.subject) return row.summary;
    if (row.action === 'update' && (row.detail === 'visible' || row.detail === 'hidden')) {
      return t(row.detail === 'visible' ? 'act_s_visible' : 'act_s_hidden', { subject: isolate(row.subject) });
    }
    let detail = row.detail;
    if (detail && row.entity_type === 'order') detail = t(`act_st_${detail}`);
    if (detail && row.entity_type === 'user') detail = t(`act_role_${detail}`);
    return t(`act_s_${row.action}`, { subject: isolate(row.subject), detail: isolate(detail) });
  };

  const chip = (active) =>
    `inline-flex min-h-11 items-center rounded-medium border px-3 py-1 text-xs font-semibold transition ${
      active ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
    }`;

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{t('admin_activity')}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-ink">{t('admin_activity')}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t('act_sub')}</p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('act_search')}
            className="min-h-11 w-full rounded-medium border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-primary focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="me-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('act_when')}</span>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => setFrom(event.target.value)}
              aria-label={t('act_from')}
              className="min-h-11 rounded-medium border border-line bg-surface-2 px-2.5 py-1.5 text-xs text-ink focus:border-primary focus:outline-none"
            />
            <span className="text-xs text-ink-soft">{t('act_to')}</span>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
              aria-label={t('act_to')}
              className="min-h-11 rounded-medium border border-line bg-surface-2 px-2.5 py-1.5 text-xs text-ink focus:border-primary focus:outline-none"
            />
            {(from || to) && (
              <button
                type="button"
                onClick={() => {
                  setFrom('');
                  setTo('');
                }}
                className="min-h-11 rounded-medium border border-line bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-soft hover:border-primary"
              >
                {t('act_clear_dates')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="me-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('act_kind')}</span>
            <button type="button" onClick={() => setAction('')} className={chip(action === '')}>
              {t('act_all')}
            </button>
            {ACTIONS.map((value) => (
              <button key={value} type="button" onClick={() => setAction(value)} className={chip(action === value)}>
                {t(`act_action_${value}`)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="me-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('act_what')}</span>
            <button type="button" onClick={() => setEntity('')} className={chip(entity === '')}>
              {t('act_all')}
            </button>
            {ENTITIES.map((value) => (
              <button key={value} type="button" onClick={() => setEntity(value)} className={chip(entity === value)}>
                {t(`act_entity_${value}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-primary" />
            </div>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-soft">{t('act_none')}</p>
          ) : (
            grouped.map((group) => (
              <section key={group.key} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
                {/* The date belongs to the day, not to every row, so it is written
                    once above the rows that share it. */}
                <h2 className="py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  {dayLabel(group.day, lang)}
                </h2>
                <div className="divide-y divide-line">
                  {group.rows.map((row) => (
                    <div key={row.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE[row.action] || TONE.update}`}>
                            {t(`act_action_${row.action}`)}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                            {t(`act_entity_${row.entity_type}`)}
                            {row.entity_id ? ` #${row.entity_id}` : ''}
                          </span>
                        </div>
                        {/* The sentence is in the page's own language, so it takes
                            the page's direction. dir="auto" read the first strong
                            character, a Latin product name, and flipped an Arabic
                            sentence to left to right. */}
                        <p className="mt-1 text-sm text-ink" dir={lang === 'ar' ? 'rtl' : 'ltr'}>{sentence(row)}</p>
                        <p className="mt-0.5 text-xs text-ink-soft" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                          {t('act_by')} {isolate(row.actor_name)}
                          {row.actor_role && row.actor_role.toLowerCase() !== row.actor_name.toLowerCase()
                            ? ` (${t(`act_role_${row.actor_role}`)})`
                            : ''}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-ink-soft">{timeLabel(row.created_at, lang)}</span>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        {!loading && rows.length > 0 && (
          <p className="mt-3 border-t border-line pt-3 text-[11px] text-ink-soft">
            {filtering ? t('act_showing_filtered', { count: rows.length }) : t('act_showing', { count: rows.length })}
          </p>
        )}
      </div>
    </div>
  );
};

export default AdminActivity;
