import {
  Activity,
  BarChart3,
  Compass,
  Dna,
  GitCompare,
  LayoutDashboard,
  Menu,
  Scissors,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { getHealth } from '../services/api';
import type { HealthResponse } from '../types/api';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/genomics', label: 'Genomics Lab', icon: GitCompare, end: false },
  { to: '/crispr', label: 'CRISPR Designer', icon: Scissors, end: false },
  { to: '/population', label: 'Rescue Simulator', icon: Users, end: false },
  { to: '/rewilding', label: 'Rewilding', icon: Compass, end: false },
  { to: '/benchmark', label: 'Benchmark', icon: BarChart3, end: false },
] as const;

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getHealth({ signal: controller.signal })
      .then((res) => {
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHealthError(true);
        }
      });
    return () => controller.abort();
  }, []);

  const upCount = health
    ? Object.values(health.engines).filter((s) => s === 'UP').length
    : 0;
  const totalCount = health ? Object.keys(health.engines).length : 4;

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <div className="flex items-center justify-between border-b border-line bg-sidebar px-4 py-3 text-ink-inverse lg:hidden">
        <div className="flex items-center gap-2.5">
          <Dna className="h-5 w-5 text-accent-soft" />
          <span className="font-serif text-lg font-semibold tracking-wide">
            GENETIC RESCUE OS
          </span>
        </div>
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-full p-2 text-ink-inverse hover:bg-sidebar-elevated"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } w-full shrink-0 flex-col justify-between bg-sidebar p-5 text-ink-inverse lg:flex lg:min-h-screen lg:w-72`}
      >
        <div>
          <div className="mb-8 flex items-center gap-3 px-2 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-ink-inverse">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-xl font-semibold tracking-wide text-ink-inverse">
                GENETIC RESCUE
              </p>
              <p className="text-[11px] uppercase tracking-widest text-ink-muted">
                Conservation OS
              </p>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="space-y-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-accent text-ink-inverse'
                      : 'text-ink-inverse/75 hover:bg-sidebar-elevated hover:text-ink-inverse'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-8 rounded-2xl bg-sidebar-elevated p-4">
          <div className="flex items-center justify-between text-xs font-medium text-ink-inverse/80">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-accent-soft" />
              Gateway Health
            </span>
            <span
              className={
                healthError
                  ? 'text-status-error'
                  : health?.status === 'UP'
                    ? 'text-accent-soft'
                    : 'text-status-warn'
              }
            >
              {healthError ? 'OFFLINE' : (health?.status ?? 'CHECKING')}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">
            {healthError
              ? 'Java gateway unreachable'
              : `${upCount}/${totalCount} Python engines UP`}
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
