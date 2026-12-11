/* One source for .btn, .btn2, .btn.btn-sm and the header chip, as utilities.
   Rule for callers: never pass px-*, min-h-*, gap-* or text-[..] in className.
   Pick a size instead. Display is left to the caller: a chip that must vanish
   below a breakpoint passes `hidden lg:inline-flex`, and an injected
   `inline-flex` here would defeat that `hidden` by stylesheet order. Two utilities for the same property fight by stylesheet
   order, not by class order, so an override here would be unpredictable. */

const BASE =
  'items-center justify-center rounded-medium border text-center ' +
  'font-sans font-semibold leading-none rtl:leading-normal ' +
  'transition-colors duration-150 ease-[ease] ' +
  'active:shadow-[inset_0_0_0_1px_var(--page)] ' +
  'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed';

const KIND = {
  primary:
    'border-brand bg-brand text-on-brand ' +
    'hov:border-ink hov:bg-ink hov:text-page ' +
    'disabled:border-line disabled:bg-line disabled:text-muted ' +
    'aria-disabled:border-line aria-disabled:bg-line aria-disabled:text-muted ' +
    '[:is(.greenfield,.panel-green)_&]:border-on-deep [:is(.greenfield,.panel-green)_&]:bg-on-deep [:is(.greenfield,.panel-green)_&]:text-deep ' +
    '[:is(.greenfield,.panel-green)_&]:hov:border-on-deep [:is(.greenfield,.panel-green)_&]:hov:bg-transparent [:is(.greenfield,.panel-green)_&]:hov:text-on-deep ' +
    '[:is(.greenfield,.panel-green)_&]:disabled:border-on-deep [:is(.greenfield,.panel-green)_&]:disabled:bg-transparent [:is(.greenfield,.panel-green)_&]:disabled:text-on-deep [:is(.greenfield,.panel-green)_&]:disabled:opacity-45 ' +
    '[:is(.greenfield,.panel-green)_&]:aria-disabled:border-on-deep [:is(.greenfield,.panel-green)_&]:aria-disabled:bg-transparent [:is(.greenfield,.panel-green)_&]:aria-disabled:text-on-deep [:is(.greenfield,.panel-green)_&]:aria-disabled:opacity-45',
  secondary:
    'border-field bg-transparent text-ink ' +
    'hov:border-ink hov:bg-ink hov:text-page ' +
    'disabled:opacity-45 aria-disabled:opacity-45 ' +
    '[:is(.greenfield,.panel-green)_&]:border-on-deep [:is(.greenfield,.panel-green)_&]:text-on-deep ' +
    '[:is(.greenfield,.panel-green)_&]:hov:border-on-deep [:is(.greenfield,.panel-green)_&]:hov:bg-on-deep [:is(.greenfield,.panel-green)_&]:hov:text-deep',
};

const SIZE = {
  primary: 'min-h-12 gap-2 px-8 text-[16px]',          // .btn
  compact: 'min-h-11 gap-2 px-5 text-[16px]',          // .btn.btn-sm px-5
  tight: 'min-h-11 gap-2 px-4 text-[16px]',            // .btn.btn-sm px-4
  secondary: 'min-h-11 gap-2 px-6 text-[15px]',        // .btn2
  chip: 'min-h-11 min-w-11 gap-1.5 px-3 text-[14px]',  // header chip
  small: 'min-h-11 gap-1.5 px-3 text-[13px]',          // .btn2 with the footer's compact padding
  pager: 'min-h-12 gap-2 px-4 text-[16px]',            // .btn with px-4, pagination
};

const DEFAULT_SIZE = { primary: 'primary', secondary: 'secondary' };

export const btn = (kind = 'primary', size = DEFAULT_SIZE[kind]) =>
  `${BASE} ${KIND[kind]} ${SIZE[size]}`;

/* Text link in the header nav. Call sites add inline-flex. */
export const NAVLINK =
  'min-h-12 items-center border-b-2 border-transparent px-0.5 ' +
  'font-sans text-base font-semibold leading-none text-ink transition-colors duration-150 ' +
  'hover:border-line aria-[current=page]:border-accent ar:leading-normal';
