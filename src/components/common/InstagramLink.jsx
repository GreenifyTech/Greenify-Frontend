const URL = 'https://www.instagram.com/greenify.eg/';

const Mark = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

// Opens the shop's Instagram in a new tab. `compact` is the footer form.
const InstagramLink = ({ lang, compact = false, className = '' }) => {
  const label = lang === 'ar' ? 'جرينيفاي على إنستجرام' : 'Greenify on Instagram';
  return (
    <a
      href={URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className || (compact
        ? 'btn2 !min-h-[38px] !gap-1.5 !px-3 !text-[13px]'
        : 'inline-flex items-center gap-2 rounded-2xl border-2 border-ink px-6 py-4 font-bold text-ink transition-all hover:bg-primary hover:text-white active:scale-95')}
    >
      <Mark size={compact ? 16 : 20} />
      <span dir="ltr">@greenify.eg</span>
    </a>
  );
};

export default InstagramLink;
