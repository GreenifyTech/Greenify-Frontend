import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { formatWhen } from '../../components/support/ticketBits';
import { useLang } from '../../context/LangContext';

const ENTITIES = ['product', 'order', 'user', 'review', 'bouquet', 'ticket', 'category', 'knowledge'];

const TONE = {
  create: 'bg-primary/10 text-primary border-primary/30',
  update: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  delete: 'bg-red-500/10 text-red-500 border-red-500/30',
  status: 'bg-primary-soft text-primary border-line',
  role: 'bg-primary-soft text-primary border-line',
  activate: 'bg-primary/10 text-primary border-primary/30',
  deactivate: 'bg-red-500/10 text-red-500 border-red-500/30',
};

const AdminActivity = () => {
  const { t, lang } = useLang();
  const [rows, setRows] = useState([]);
  const [entity, setEntity] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getActivity({ entity_type: entity || undefined, q: query || undefined })
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(() => toast.error(t('act_failed')))
      .finally(() => setLoading(false));
  }, [entity, query, t]);

  useEffect(load, [load]);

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
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:border-primary focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEntity('')}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                entity === '' ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
              }`}
            >
              {t('act_all')}
            </button>
            {ENTITIES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setEntity(value)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  entity === value ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
                }`}
              >
                {t(`act_entity_${value}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 divide-y divide-line">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-primary" />
            </div>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-soft">{t('act_none')}</p>
          ) : (
            rows.map((row) => (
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
                  <p className="mt-1 text-sm text-ink" dir="auto">{sentence(row)}</p>
                  <p className="mt-0.5 text-xs text-ink-soft" dir="auto">
                    {t('act_by')} {isolate(row.actor_name)}
                    {row.actor_role && row.actor_role.toLowerCase() !== row.actor_name.toLowerCase()
                      ? ` (${t(`act_role_${row.actor_role}`)})`
                      : ''}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-ink-soft">{formatWhen(row.created_at, lang)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminActivity;
