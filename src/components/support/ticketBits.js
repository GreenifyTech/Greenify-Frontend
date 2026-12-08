export const TICKET_TONE = {
  open: 'bg-wheat text-on-wheat',
  in_progress: 'bg-primary-soft text-primary',
  resolved: 'bg-sprout/15 text-sprout',
  closed: 'bg-surface-2 text-ink-soft',
};

export const CATEGORIES = ['order', 'plant', 'account', 'payment', 'other'];

export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];

export const formatWhen = (value, lang) =>
  !value
    ? ''
    : new Date(value).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
