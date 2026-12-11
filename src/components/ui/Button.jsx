import { Loader2 } from 'lucide-react';
import { btn } from './button';

// One button, so hover, focus, active, loading and disabled exist in exactly one
// place instead of being retyped inline on every screen.
const Button = ({
  as: Tag = 'button', kind = 'primary', size, loading = false, disabled = false,
  className = '', children, ...rest
}) => {
  const isButton = Tag === 'button';
  return (
    <Tag
      className={`${btn(kind, size)} ${className}`}
      disabled={isButton ? disabled || loading : undefined}
      aria-disabled={!isButton && (disabled || loading) ? true : undefined}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </Tag>
  );
};

export default Button;
