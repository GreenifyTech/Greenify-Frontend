// Field primitives: the label, the hint, the error, and the three inputs that
// carry the field tokens. Nothing here sets a border radius or a colour by hand.

const FIELD =
  'w-full rounded-small border border-field-line bg-page px-3 py-2.5 text-body text-ink ' +
  'focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const Field = ({ label, hint, error, htmlFor, children, className = '' }) => (
  <label className={`block text-body ${className}`} htmlFor={htmlFor}>
    {label && <span className="mb-1 block font-medium text-ink">{label}</span>}
    {children}
    {error ? (
      <span className="mt-1 block text-caption font-normal text-danger">{error}</span>
    ) : hint ? (
      <span className="mt-1 block text-caption font-normal text-ink-soft">{hint}</span>
    ) : null}
  </label>
);

export const TextInput = ({ className = '', ...props }) => (
  <input className={`${FIELD} ${className}`} {...props} />
);

export const Select = ({ className = '', children, ...props }) => (
  <select className={`${FIELD} appearance-none ${className}`} {...props}>
    {children}
  </select>
);

export const Textarea = ({ className = '', rows = 3, ...props }) => (
  <textarea className={`${FIELD} ${className}`} rows={rows} {...props} />
);

export default Field;
