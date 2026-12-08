import { PackageOpen } from 'lucide-react';

// The state every data view needs and most of them were missing: something to
// read when there is nothing to show. Icon sits inline with the heading, not in
// a tinted square above it.
const EmptyState = ({ icon: Icon = PackageOpen, title, body, action, className = '' }) => (
  <div className={`rounded-medium border border-line bg-surface px-6 py-10 text-center ${className}`}>
    <p className="flex items-center justify-center gap-2 text-lead font-semibold text-ink">
      <Icon size={20} className="text-ink-soft" aria-hidden="true" />
      {title}
    </p>
    {body && <p className="mx-auto mt-2 max-w-md text-body text-ink-soft">{body}</p>}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

export default EmptyState;
