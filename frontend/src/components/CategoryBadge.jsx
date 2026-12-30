import { CATEGORY_MAP } from '../constants/categories.js';

export function CategoryBadge({ category, size = 'sm' }) {
  const meta = CATEGORY_MAP[category];
  const badgeClasses = meta?.badge || 'bg-violet-50 text-violet-700 border-violet-200';
  const sizeClasses =
    size === 'lg'
      ? 'px-4 py-1.5 text-sm sm:text-base tracking-wide'
      : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${badgeClasses} ${sizeClasses}`}
    >
      <span aria-hidden="true">{meta?.emoji || '✨'}</span>
      <span>{meta?.label || category}</span>
    </span>
  );
}
