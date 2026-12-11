// The one field box: 44px tall, one 4px corner, the field ring and the surface
// fill, with the focus ring and the invalid state in the same place. Kept as
// utilities so no screen can drift from it, and a caller can still add a
// height, a text size or padding without fighting a CSS layer.
export const FIELD =
  'min-h-11 w-full rounded-medium border border-field bg-surface px-3 text-ink ' +
  'focus:border-brand aria-[invalid=true]:border-error';

export const FIELD_TEXT = 'text-[17px] leading-[1.4]';
