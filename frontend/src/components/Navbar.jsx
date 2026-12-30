import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo.jsx';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-obsidian/55 backdrop-blur-xl">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="transition-opacity hover:opacity-90" aria-label="Secret Box Home">
          <BrandLogo />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-2.5" aria-label="Primary navigation">
          <Link
            to="/presentation"
            className="inline-flex items-center gap-1.5 rounded-full border border-lavender/20 bg-amethyst/15 px-3.5 py-1.5 text-xs font-medium text-lavender transition hover:border-lavender/40 hover:bg-amethyst/25 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Live Reveal</span>
          </Link>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-white/25 hover:bg-white/[0.08] sm:px-3.5 sm:text-sm"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
