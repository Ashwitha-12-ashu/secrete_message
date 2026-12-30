import { Mail } from 'lucide-react';

export function BrandLogo({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-pink-100 shadow-sm">
        <Mail className="h-4.5 w-4.5 text-amethyst" strokeWidth={1.9} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-blush ring-2 ring-white" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-semibold tracking-[0.14em] text-ink">
            SECRET BOX
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
            Class Confessions
          </span>
        </span>
      )}
    </span>
  );
}
