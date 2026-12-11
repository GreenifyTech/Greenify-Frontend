import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LifeBuoy, Loader2, Plus, Send } from 'lucide-react';
import toast from 'react-hot-toast';

import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { supportApi } from '../../api/supportApi';
import { CATEGORIES, TICKET_TONE, formatWhen } from './ticketBits';

const emptyForm = { subject: '', category: 'order', body: '' };

const TicketPanel = () => {
  const { t, tCount, lang } = useLang();
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!user) return;
    setLoading(true);
    supportApi
      .myTickets()
      .then((rows) => setTickets(Array.isArray(rows) ? rows : []))
      .catch(() => toast.error(t('support_failed')))
      .finally(() => setLoading(false));
  }, [user, t]);

  useEffect(load, [load]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await supportApi.createTicket(form);
      setForm(emptyForm);
      setOpen(false);
      toast.success(t('support_created_ok'));
      load();
    } catch {
      toast.error(t('support_failed'));
    } finally {
      setBusy(false);
    }
  };

  const card = 'rounded-2xl border border-line bg-surface p-6';

  if (!user) {
    return (
      <div className={`${card} mb-12 text-center`}>
        <LifeBuoy size={28} className="mx-auto text-primary" aria-hidden="true" />
        <p className="mt-3 text-sm text-ink-soft">{t('support_login_needed')}</p>
        <Link
          to="/login"
          className="mt-4 inline-flex rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary"
        >
          {t('support_signin')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{t('support_kicker')}</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">{t('support_mine')}</h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-medium border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-2"
        >
          {open ? <Plus size={16} className="rotate-45" aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {t('support_new')}
        </button>
      </div>

      {open ? (
        <form onSubmit={submit} className={`${card} mt-4 space-y-4`}>
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('support_subject')}</span>
              <input
                required
                minLength={3}
                maxLength={140}
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                placeholder={t('support_subject_ph')}
                className="w-full rounded-medium border border-line bg-page px-3 py-2 text-ink outline-none focus:border-primary"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">{t('support_category')}</span>
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                className="w-full rounded-medium border border-line bg-page px-3 py-2 text-ink outline-none focus:border-primary"
              >
                {CATEGORIES.map((key) => (
                  <option key={key} value={key}>
                    {t(`support_cat_${key}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('support_message')}</span>
            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={4}
              value={form.body}
              onChange={(event) => setForm({ ...form, body: event.target.value })}
              placeholder={t('support_message_ph')}
              className="w-full rounded-medium border border-line bg-page px-3 py-2 text-ink outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
            {t('support_send')}
          </button>
        </form>
      ) : null}

      <div className="mt-4 space-y-3">
        {loading && tickets.length === 0 ? (
          <div className="skeleton h-20 rounded-2xl" aria-hidden="true" />
        ) : null}
        {!loading && tickets.length === 0 ? (
          <p className={`${card} text-sm text-ink-soft`}>{t('support_none')}</p>
        ) : null}
        {tickets.map((ticket) => (
          <Link
            key={ticket.id}
            to={`/support/${ticket.id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 hover:bg-surface-2"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">
                #{ticket.id} · {ticket.subject}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                {t('support_created', { date: formatWhen(ticket.created_at, lang) })} ·{' '}
                {tCount('support_replies', ticket.reply_count)}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${TICKET_TONE[ticket.status] || ''}`}>
              {t(`support_status_${ticket.status}`)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TicketPanel;
