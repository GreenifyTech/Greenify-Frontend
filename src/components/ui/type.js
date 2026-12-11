/* One source for .lab, .num, .num-xl and the four display roles, as utilities.
   Rules for callers:
   - Never pass text-[..], leading-*, tracking-*, font-* or a text colour on top
     of these. Two utilities for one property fight by stylesheet order, not by
     class order. Use the options on display() or add a named variant here.
   - Arabic keys on html[lang="ar"] through the `ar:` variant in index.css,
     exactly as the old CSS did. It is not tied to dir. */

/* Kicker. On a green surface it is mustard: clay measures 2.24:1 on the field. */
export const LAB =
  'font-sans text-[13px] font-semibold leading-[1.3] uppercase tracking-[0.1em] text-accent ' +
  '[:is(.greenfield,.panel-green)_&]:text-warn';

/* Plate number on a tag card. Numerals stay Latin in both languages. */
export const NUM =
  'font-display text-[44px] font-normal italic leading-[0.9] text-accent lining-nums tabular-nums';


/* A plate number used as a section event, not on a card. One per page. */
export const NUM_XL =
  'font-display text-[length:clamp(56px,8vw,120px)] font-normal italic leading-[0.85] ' +
  'tracking-[-0.01em] text-accent lining-nums tabular-nums ' +
  'ar:leading-[1.7] ar:tracking-normal';

const ROLES = {
  xl: {
    face: 'font-display font-bold tracking-[-0.02em] ar:font-arabic-display ar:font-bold ar:tracking-normal',
    size: 'text-[length:clamp(40px,9.5vw,132px)]',
    lead: 'leading-[0.92] ar:leading-[var(--lh-display-xl)]',
    vocal: 'leading-[0.92] ar:leading-[var(--lh-display-vocalised)]',
  },
  l: {
    face: 'font-display font-semibold tracking-[-0.015em] ar:font-arabic-display ar:font-bold ar:tracking-normal',

    size: 'text-[length:clamp(38px,6.5vw,88px)]',
    lead: 'leading-[0.98] ar:leading-[var(--lh-display-l)]',
    vocal: 'leading-[0.98] ar:leading-[var(--lh-display-vocalised)]',
  },
  m: {
    face: 'font-display font-semibold tracking-[-0.01em] ar:font-arabic-display ar:font-bold ar:tracking-normal',
    size: 'text-[length:clamp(34px,5vw,64px)]',
    lead: 'leading-[1.02] ar:leading-[var(--lh-display-m)]',
    vocal: 'leading-[1.02] ar:leading-[var(--lh-display-vocalised)]',
  },
  /* Section heading: the role below display-m. No vocalised form, as before. */
  s: {
    face: 'font-display font-semibold tracking-[-0.005em] ar:font-arabic-display ar:font-bold ar:tracking-normal',
    size: 'text-[length:clamp(24px,2.6vw,32px)]',
    lead: 'leading-[1.18] ar:leading-[var(--lh-display-l)]',
    vocal: 'leading-[1.18] ar:leading-[var(--lh-display-l)]',

  },
};

/* display('m') is .display-m. Options exist for call sites that set their own
   size or line-height on top of the role (Products.jsx does): pass false and
   the role leaves that property alone, so nothing fights.
   vocalised replaces .display-*.vocalised. */
export const display = (role = 'm', { size = true, leading = true, vocalised = false } = {}) => {
  const r = ROLES[role];
  return `${r.face}${size ? ` ${r.size}` : ''}${leading ? ` ${vocalised ? r.vocal : r.lead}` : ''}`;
};
