import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from './ui';

const links = [
  { to: '/', label: 'Home' },
  { to: '/store', label: 'Store' },
  { to: '/account', label: 'Library' },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { account, demo } = useAuth();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'border-b border-white/10 bg-ink/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <span className="relative grid h-9 w-9 place-items-center rounded-lg border border-amber-400/40 bg-amber-400/[0.07]">
            <span className="font-display text-[13px] font-extrabold tracking-tight text-amber-300">TC</span>
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#38bdf8]" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[13px] font-extrabold tracking-[0.18em] text-bone">
              TUCCI <span className="text-amber-300">CYBER</span> NATION
            </span>
            <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.28em] text-bone/40">Digital goods / est. 2026</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors',
                  isActive ? 'text-amber-300' : 'text-bone/60 hover:text-bone',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {demo && (
            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/5 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-cyan-300/80">
              Preview mode
            </span>
          )}
          <Link
            to={account ? '/account' : '/store'}
            className="inline-flex items-center gap-2 rounded-full bg-bone px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink transition-transform hover:-translate-y-0.5"
          >
            {account ? 'Library' : 'Browse store'}
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-bone md:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <div className={cn('overflow-hidden border-t border-white/10 bg-ink/95 backdrop-blur-xl transition-all md:hidden', open ? 'max-h-80' : 'max-h-0 border-transparent')}>
        <div className="space-y-1 px-4 py-4">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-lg px-3 py-3 font-mono text-[11px] uppercase tracking-[0.18em]',
                  isActive ? 'bg-amber-400/10 text-amber-300' : 'text-bone/70',
                )
              }
            >
              {l.label}
              <Download size={14} className="opacity-40" />
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
