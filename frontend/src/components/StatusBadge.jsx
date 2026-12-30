import { AlertTriangle } from 'lucide-react';

export function FlagBadge({ count = 0 }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
      <AlertTriangle className="h-3 w-3" />
      <span>Flagged{count > 1 ? ` (${count})` : ''}</span>
    </span>
  );
}
