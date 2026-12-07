/**
 * Counting words for both languages.
 *
 * Arabic changes the noun with the number: 1 قسم, 2 قسمان, 3-10 أقسام,
 * 11-99 قسمًا, and 100+ back to قسم. English only splits on one/other.
 * Strings carry the forms as suffixes (_zero, _one, _two, _few, _many,
 * _other) and the lookup picks the right one, so no screen hand-writes a case.
 */

export const arabicForm = (count) => {
  const n = Math.abs(Number(count) || 0);
  if (!Number.isInteger(n)) return 'other';
  if (n === 0) return 'zero';
  if (n === 1) return 'one';
  if (n === 2) return 'two';
  const rest = n % 100;
  if (rest >= 3 && rest <= 10) return 'few';
  if (rest >= 11 && rest <= 99) return 'many';
  return 'other';
};

export const pluralForm = (lang, count) =>
  lang === 'ar' ? arabicForm(count) : Number(count) === 1 ? 'one' : 'other';
