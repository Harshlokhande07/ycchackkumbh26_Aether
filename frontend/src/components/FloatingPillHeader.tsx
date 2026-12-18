import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

const LEFT_LINKS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/genomics', label: 'Genomics Lab', end: false },
  { to: '/crispr', label: 'CRISPR', end: false },
] as const;

const RIGHT_LINKS = [
  { to: '/population', label: 'Rescue Sim', end: false },
  { to: '/rewilding', label: 'Rewilding', end: false },
  { to: '/benchmark', label: 'Benchmark', end: false },
] as const;

const ALL_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS];

function PillNavLink({
  to,
  label,
  end,
  onClick,
}: {
  to: string;
  label: string;
  end: boolean;
  onClick?: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `relative inline-flex items-center whitespace-nowrap py-1 text-sm font-medium leading-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-inverse focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
          isActive ? 'text-ink-inverse' : 'text-ink-inverse/85 hover:text-ink-inverse'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span>{label}</span>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 left-0 right-0 h-[1.5px] rounded-full bg-ink-inverse"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

export function FloatingPillHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const surfaceClass = scrolled ? 'glass-pill-scrolled' : 'glass-pill-dark';

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
      <div
        className={`glass-pill-nav ${surfaceClass} flex items-center justify-between gap-4 rounded-full px-6 py-2.5 text-ink-inverse`}
      >
        <nav aria-label="Primary left" className="hidden flex-1 items-center justify-start gap-5 lg:flex">
          {LEFT_LINKS.map((item) => (
            <PillNavLink key={item.to} {...item} />
          ))}
        </nav>

        <NavLink
          to="/"
          end
          className="flex shrink-0 flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-inverse"
        >
          <span className="font-sans text-sm font-semibold uppercase tracking-[0.22em] text-ink-inverse">
            GENETIC RESCUE
          </span>
          <span className="text-[10px] leading-tight tracking-wide text-ink-inverse/80">
            Every Genome Matters
          </span>
        </NavLink>

        <nav aria-label="Primary right" className="hidden flex-1 items-center justify-end gap-5 lg:flex">
          {RIGHT_LINKS.map((item) => (
            <PillNavLink key={item.to} {...item} />
          ))}
        </nav>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-full p-1.5 text-ink-inverse hover:bg-ink-inverse/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-inverse lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`glass-pill-nav ${surfaceClass} mt-2 grid grid-cols-2 gap-3 rounded-2xl p-4 text-ink-inverse lg:hidden`}
        >
          {ALL_LINKS.map((item) => (
            <PillNavLink
              key={item.to}
              {...item}
              onClick={() => setMobileOpen(false)}
            />
          ))}
        </nav>
      )}
    </header>
  );
}
