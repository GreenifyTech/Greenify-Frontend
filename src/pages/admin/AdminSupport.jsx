import { useCallback, useEffect, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';

import { supportApi } from '../../api/supportApi';
import { STATUSES, TICKET_TONE, formatWhen } from '../../components/support/ticketBits';
import { useLang } from '../../context/LangContext';

const AdminSupport = () => {
  const { t, tCount, lang } = useLang();
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    supportApi
      .adminTickets({ status: status || undefined, q: query || undefined })
      .then((rows) => setTickets(Array.isArray(rows) ? rows : []))
      .catch(() => toast.error(t('adm_support_failed')))
      .finally(() => setLoading(false));
  }, [status, query, t]);

  useEffect(load, [load]);

  const openTicket = async (id) => {
    try {
      setSelected(await supportApi.adminTicket(id));
      setBody('');
    } catch {
      toast.error(t('adm_support_failed'));
    }
  };

  const setTicketStatus = async (next) => {
    if (!selected) return;
    setBusy(true);
    try {
      const updated = await supportApi.adminStatus(selected.id, next);
      setSelected({ ...selected, status: updated.status });
      setTickets((rows) => rows.map((row) => (row.id === updated.id ? { ...row, status: updated.status } : row)));
      toast.success(t('adm_support_saved'));
    } catch {
      toast.error(t('adm_support_failed'));
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!selected || !body.trim()) return;
    setBusy(true);
    try {
      await supportApi.adminReply(selected.id, body.trim());
      setBody('');
      toast.success(t('support_reply_ok'));
      await openTicket(selected.id);
      load();
    } catch (error) {
      toast.error(error?.response?.status === 409 ? t('support_closed_note') : t('adm_support_failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{t('admin_support')}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-ink">{t('admin_support')}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t('adm_support_sub')}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[380px_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-col gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('adm_support_search')}
              className="w-full rounded-medium border border-line bg-page px-3 py-2 text-base sm:text-sm text-ink outline-none focus:border-primary"
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-medium border border-line bg-page px-3 py-2 text-base sm:text-sm text-ink outline-none focus:border-primary"
            >
              <option value="">{t('adm_support_all')}</option>
              {STATUSES.map((key) => (
                <option key={key} value={key}>
                  {t(`support_status_${key}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 space-y-2">
            {loading && tickets.length === 0 ? <div className="skeleton h-16 rounded-xl" aria-hidden="true" /> : null}
            {!loading && tickets.length === 0 ? <p className="px-1 py-3 text-sm text-ink-soft">{t('adm_support_none')}</p> : null}
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => openTicket(ticket.id)}
                className={`w-full rounded-medium border px-3 py-3 text-start transition-colors ${
                  selected?.id === ticket.id ? 'border-primary bg-primary-soft' : 'border-line bg-page hover:bg-surface-2'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-ink">#{ticket.id} · {ticket.subject}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TICKET_TONE[ticket.status] || ''}`}>
                    {t(`support_status_${ticket.status}`)}
                  </span>
                </span>
                <span className="mt-1 block truncate text-xs text-ink-soft">
                  {ticket.customer_name} · {formatWhen(ticket.updated_at, lang)} · {tCount('support_replies', ticket.reply_count)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          {!selected ? (
            <p className="py-16 text-center text-sm text-ink-soft">{t('adm_support_pick')}</p>
          ) : (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">
                    #{selected.id} · {selected.subject}
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft">
                    {t('adm_support_customer')}: {selected.customer_name} · {t(`support_cat_${selected.category}`)} ·{' '}
                    {formatWhen(selected.created_at, lang)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((key) => (
                    <button
                      key={key}
                      type="button"
                      disabled={busy || selected.status === key}
                      onClick={() => setTicketStatus(key)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold disabled:opacity-50 ${
                        selected.status === key ? 'bg-primary text-on-primary' : 'border border-line text-ink-soft hover:bg-surface-2'
                      }`}
                    >
                      {t(`support_status_${key}`)}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line rounded-medium bg-page px-4 py-3 text-sm leading-6 text-ink">
                <bdi>{selected.body}</bdi>
              </p>

              <div className="mt-3 space-y-2">
                {selected.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className={`rounded-medium border px-4 py-3 ${
                      reply.author_role === 'admin' ? 'border-primary/30 bg-primary-soft' : 'border-line bg-page'
                    }`}
                  >
                    <p className="text-xs font-semibold text-ink-soft">
                      {reply.author_role === 'admin' ? t('support_support') : reply.author_name} · {formatWhen(reply.created_at, lang)}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink"><bdi>{reply.body}</bdi></p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="mt-4">
                <textarea
                  rows={3}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder={t('adm_support_reply_ph')}
                  className="w-full rounded-medium border border-line bg-page px-3 py-2 text-base sm:text-sm text-ink outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={busy || !body.trim()}
                  className="mt-2 inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2 text-sm font-semibold text-on-primary disabled:opacity-60"
                >
                  {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                  {t('adm_support_send')}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSupport;
