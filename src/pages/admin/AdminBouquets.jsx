import { useCallback, useEffect, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';

import { bouquetApi } from '../../api/bouquetApi';
import { formatWhen } from '../../components/support/ticketBits';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';
import { listText } from '../../utils/bouquetText';

const STATUSES = ['ordered', 'in_review', 'accepted', 'declined', 'ready'];

const TONE = {
  ordered: 'bg-surface-2 text-ink-soft border-line',
  in_review: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  accepted: 'bg-primary/10 text-primary border-primary/30',
  declined: 'bg-red-500/10 text-red-500 border-red-500/30',
  ready: 'bg-primary text-white border-primary',
};

const AdminBouquets = () => {
  const { t, lang } = useLang();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    bouquetApi
      .adminList({ status: status || undefined, q: query || undefined })
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(() => toast.error(t('adm_bouquet_failed')))
      .finally(() => setLoading(false));
  }, [status, query, t]);

  useEffect(load, [load]);

  const open = async (id) => {
    try {
      setSelected(await bouquetApi.adminGet(id));
      setNote('');
    } catch {
      toast.error(t('adm_bouquet_failed'));
    }
  };

  const move = async (next) => {
    if (!selected) return;
    setBusy(true);
    try {
      const updated = await bouquetApi.adminStatus(selected.id, next);
      setSelected(updated);
      setRows((list) => list.map((row) => (row.id === updated.id ? { ...row, status: updated.status } : row)));
      toast.success(t('adm_bouquet_saved'));
    } catch {
      toast.error(t('adm_bouquet_failed'));
    } finally {
      setBusy(false);
    }
  };

  const sendNote = async (event) => {
    event.preventDefault();
    if (!selected || !note.trim()) return;
    setBusy(true);
    try {
      const updated = await bouquetApi.adminReply(selected.id, note.trim());
      setSelected(updated);
      setNote('');
      toast.success(t('adm_bouquet_sent'));
      load();
    } catch {
      toast.error(t('adm_bouquet_failed'));
    } finally {
      setBusy(false);
    }
  };

  const statusLabel = (value) => t(`bq_status_${value}`);

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{t('admin_bouquets')}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-ink">{t('admin_bouquets')}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t('adm_bouquet_sub')}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[380px_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-col gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('adm_bouquet_search')}
              className="min-h-11 w-full rounded-medium border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-primary focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setStatus('')}
                className={`inline-flex min-h-11 items-center rounded-medium border px-3 py-1 text-xs font-semibold transition ${
                  status === '' ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
                }`}
              >
                {t('adm_bouquet_all')}
              </button>
              {STATUSES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatus(value)}
                  className={`inline-flex min-h-11 items-center rounded-medium border px-3 py-1 text-xs font-semibold transition ${
                    status === value ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
                  }`}
                >
                  {statusLabel(value)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 size={20} className="animate-spin text-primary" />
              </div>
            ) : rows.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-soft">{t('adm_bouquet_none')}</p>
            ) : (
              rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => open(row.id)}
                  className={`w-full rounded-medium border p-3 text-start transition ${
                    selected?.id === row.id ? 'border-primary bg-primary/5' : 'border-line bg-surface-2 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {row.name} · #{row.id}
                    </span>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE[row.status] || TONE.ordered}`}>
                      {statusLabel(row.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft" dir="auto">
                    {row.customer_name} · {formatWhen(row.created_at, lang)} · {formatPrice(row.estimated_price)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          {!selected ? (
            <p className="py-16 text-center text-sm text-ink-soft">{t('adm_bouquet_pick')}</p>
          ) : (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">
                    {selected.name} · #{selected.id}
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft" dir="auto">
                    {selected.customer_name} · {selected.customer_email}
                    {selected.customer_phone ? ` · ${selected.customer_phone}` : ''}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {formatWhen(selected.created_at, lang)}
                    {selected.order_id ? ` · ${t('adm_bouquet_order')} #${selected.order_id}` : ''}
                  </p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${TONE[selected.status] || TONE.ordered}`}>
                  {statusLabel(selected.status)}
                </span>
              </div>

              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_flowers')}</dt>
                  <dd className="mt-0.5 text-ink" dir="auto">{listText(selected.flower_types, lang)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_colors')}</dt>
                  <dd className="mt-0.5 text-ink" dir="auto">{listText(selected.colors, lang)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_qty')}</dt>
                  <dd className="mt-0.5 text-ink">{selected.total_quantity}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_estimate')}</dt>
                  <dd className="mt-0.5 text-ink">{formatPrice(selected.estimated_price)}</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl border border-line bg-surface-2 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_notes')}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-ink" dir="auto">
                  {selected.notes || t('adm_bouquet_no_notes')}
                </p>
                {selected.reference_image_url ? (
                  <a
                    href={selected.reference_image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-xs font-semibold text-primary underline"
                  >
                    {t('adm_bouquet_reference')}
                  </a>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {STATUSES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={busy}
                    onClick={() => move(value)}
                    className={`inline-flex min-h-11 items-center rounded-medium border px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                      selected.status === value ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
                    }`}
                  >
                    {statusLabel(value)}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-line bg-surface-2 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{t('adm_bouquet_last_note')}</p>
                {selected.admin_note ? (
                  <>
                    <p className="mt-1 whitespace-pre-line text-sm text-ink" dir="auto">{selected.admin_note}</p>
                    <p className="mt-1 text-[11px] text-ink-soft">{formatWhen(selected.admin_replied_at, lang)}</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-ink-soft">{t('adm_bouquet_no_note')}</p>
                )}
              </div>

              <form onSubmit={sendNote} className="mt-3">
                <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft" htmlFor="bq-note">
                  {t('adm_bouquet_note_label')}
                </label>
                <textarea
                  id="bq-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                  placeholder={t('adm_bouquet_note_ph')}
                  className="mt-1 min-h-11 w-full rounded-medium border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-primary focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={busy || !note.trim()}
                    className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50"
                  >
                    <Send size={15} />
                    {t('adm_bouquet_send')}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBouquets;
