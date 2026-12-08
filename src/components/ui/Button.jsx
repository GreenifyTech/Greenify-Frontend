import { Loader2 } from 'lucide-react';

// One button, so hover, focus, active, loading and disabled exist in exactly one
// place instead of being retyped inline on every screen.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-medium font-semibold transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
  'disabled:opacity-50 disabled:pointer-events-none';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:opacity-90 active:opacity-100',
  secondary: 'border border-line bg-surface text-ink hover:border-primary hover:text-primary',
  ghost: 'text-ink hover:bg-surface-2',
  danger: 'border border-danger text-danger hover:bg-danger hover:text-on-primary',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-caption',
  md: 'px-4 py-2.5 text-body min-h-11',
  lg: 'px-5 py-3 text-lead min-h-12',
};

const Button = ({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) => {
  const isButton = Tag === 'button';
  return (
    <Tag
      className={`${BASE} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
      disabled={isButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </Tag>
  );
};

export default Button;
