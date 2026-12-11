import { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, Send } from 'lucide-react';
import toast from 'react-hot-toast';

import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { supportApi } from '../api/supportApi';
import { TICKET_TONE, formatWhen } from '../components/support/ticketBits';

const SupportTicket = () => {
  const { id } = useParams();
  const { t, lang } = useLang();
  const { user } = useContext(AuthContext);
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    supportApi
      .ticket(Number(id))
      .then(setTicket)
      .catch(() => toast.error(t('support_failed')))
      .finally(() => setLoading(false));
  }, [id, t]);

  useEffect(load, [load]);

  const sendReply = async (event) => {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try {
      await supportApi.reply(Number(id), body.trim());
      setBody('');
      toast.success(t('support_reply_ok'));
      load();
    } catch (error) {
      toast.error(error?.response?.status === 409 ? t('support_closed_note') : t('support_failed'));
    } finally {
      setBusy(false);
    }
  };

  const closeTicket = async () => {
    setBusy(true);
    try {
      await supportApi.close(Number(id));
      toast.success(t('support_close_ok'));
      load();
    } catch {
      toast.error(t('support_failed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading && !ticket) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-52 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-64 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-ink-soft">{t('support_failed')}</p>
        <Link to="/support" className="mt-4 inline-block text-sm font-semibold text-primary underline">
          {t('support_back')}
        </Link>
      </div>
    );
  }

  const closed = ticket.status === 'closed';

  return (
    <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <Link to="/support" className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
        {t('support_back')}
      </Link>

      <div className="mt-4 rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">#{ticket.id}</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink">{ticket.subject}</h1>
            <p className="mt-1 text-xs text-ink-soft">
              {t('support_created', { date: formatWhen(ticket.created_at, lang) })} · {t(`support_cat_${ticket.category}`)}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${TICKET_TONE[ticket.status] || ''}`}>
            {t(`support_status_${ticket.status}`)}
          </span>
        </div>
        <p className="mt-5 whitespace-pre-line text-sm leading-6 text-ink"><bdi>{ticket.body}</bdi></p>
      </div>

      <div className="mt-4 space-y-3">
        {ticket.replies.map((reply) => (
          <div
            key={reply.id}
            className={`rounded-2xl border p-4 ${
              reply.author_role === 'admin' ? 'border-primary/30 bg-primary-soft' : 'border-line bg-surface'
            }`}
          >
            <p className="text-xs font-semibold text-ink-soft">
              {reply.author_role === 'admin' ? t('support_support') : reply.mine ? t('support_you') : reply.author_name} ·{' '}
              {formatWhen(reply.created_at, lang)}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink"><bdi>{reply.body}</bdi></p>
          </div>
        ))}
      </div>

      {closed ? (
        <p className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-soft">
          <Lock size={15} aria-hidden="true" />
          {t('support_closed_note')}
        </p>
      ) : (
        <form onSubmit={sendReply} className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">{t('support_reply')}</span>
            <textarea
              rows={3}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={t('support_reply_ph')}
              className="w-full rounded-medium border border-line bg-page px-3 py-2 text-ink outline-none focus:border-primary"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy || !body.trim()}
              className="inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
              {t('support_send_reply')}
            </button>
            {ticket.mine ? (
              <button
                type="button"
                onClick={closeTicket}
                disabled={busy}
                className="min-h-11 rounded-medium border border-line px-4 py-2.5 text-sm font-semibold text-ink-soft hover:bg-surface-2"
              >
                {t('support_close')}
              </button>
            ) : null}
          </div>
        </form>
      )}
    </div>
  );
};

export default SupportTicket;
