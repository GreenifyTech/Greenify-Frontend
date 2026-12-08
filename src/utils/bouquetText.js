// Bouquets store their flower and colour lists as JSON text in one column, so a
// list has to be turned back into words before it reaches a screen.
const SEPARATORS = { ar: '، ', en: ', ' };

export const listText = (value, lang = 'en') => {
  if (!value) return '';
  const separator = SEPARATORS[lang] || SEPARATORS.en;
  if (Array.isArray(value)) return value.filter(Boolean).join(separator);
  const text = String(value).trim();
  if (text.startsWith('[') && text.endsWith(']')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.filter(Boolean).join(separator);
    } catch {
      return text;
    }
  }
  return text;
};
