import { AlertTriangle } from 'lucide-react';

import Button from './Button';

// A data view that failed says so in place, with a way to try again, instead of
// leaving a toast behind and an empty screen.
const ErrorState = ({ title, body, onRetry, retryLabel, className = '' }) => (
  <div className={`rounded-medium border border-line bg-surface px-6 py-8 text-center ${className}`} role="alert">
    <p className="flex items-center justify-center gap-2 text-lead font-semibold text-ink">
      <AlertTriangle size={20} className="text-danger" aria-hidden="true" />
      {title}
    </p>
    {body && <p className="mx-auto mt-2 max-w-md text-body text-ink-soft">{body}</p>}
    {onRetry && (
      <div className="mt-4 flex justify-center">
        <Button variant="secondary" size="sm" onClick={onRetry}>{retryLabel}</Button>
      </div>
    )}
  </div>
);

export default ErrorState;
