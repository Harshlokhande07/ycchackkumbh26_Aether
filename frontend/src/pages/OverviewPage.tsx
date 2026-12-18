import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  GitCompare,
  RefreshCw,
  Scissors,
  Users,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBanner, LoadingState, PageHeader } from '../components/StatusStates';
import { getHealth } from '../services/api';
import type { HealthResponse } from '../types/api';

const MODULES = [
  {
    to: '/genomics',
    title: 'Comparative Genomics Lab',
    description: 'Align orthologous FASTA sequences and identify SNP, insertion, and deletion variants.',
    icon: GitCompare,
    port: ':8001',
  },
  {
    to: '/crispr',
    title: 'CRISPR Safety Designer',
    description: 'Detect NGG PAM sites, score candidate guides, and inspect off-target mismatch coordinates.',
    icon: Scissors,
    port: ':8002',
  },
  {
    to: '/population',
    title: 'Genetic Rescue Simulator',
    description: 'Compare random mating vs. genetic rescue across heterozygosity, inbreeding F, and extinction risk.',
    icon: Users,
    port: ':8003',
  },
  {
    to: '/rewilding',
    title: 'Ecological Rewilding Twin',
    description: 'Project habitat suitability shifts under warming scenarios for reintroduction planning.',
    icon: Compass,
    port: ':8004',
  },
] as const;

export function OverviewPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getHealth({ signal });
      setHealth(data);
    } catch (err) {
      if (!signal?.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to reach Java gateway');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth]);

  return (
    <div>
      <PageHeader
        eyebrow="Conservation Platform"
        title="Advancing Comparative Genomics & Genetic Rescue"
        description="Unified computational workspace connecting comparative genomics, CRISPR safety ranking, population rescue modeling, and ecological rewilding."
        badge={
          <Link
            to="/benchmark"
            className="inline-flex items-center gap-2 rounded-full bg-sidebar px-4 py-2 text-xs font-medium text-ink-inverse transition-colors duration-150 hover:bg-accent"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            View Benchmark
          </Link>
        }
      />

      <section className="mb-8 rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-accent" />
            <h2 className="font-serif text-2xl font-semibold text-ink">System Health</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              void loadHealth();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3.5 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-line/50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {loading && <LoadingState message="Checking Java gateway and Python engines..." />}

        {!loading && error && <ErrorBanner message={`Gateway unreachable: ${error}`} />}

        {!loading && !error && health && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-ink-secondary">Gateway Status:</span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  health.status === 'UP'
                    ? 'bg-accent-soft text-status-up'
                    : 'bg-surface-muted text-status-warn'
                }`}
              >
                {health.status}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(health.engines).map(([name, status]) => {
                const isUp = status === 'UP';
                return (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface-muted/60 px-4 py-3"
                  >
                    <span className="text-sm font-medium capitalize text-ink">{name}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isUp ? 'text-status-up' : 'text-status-error'
                      }`}
                    >
                      {isUp ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">Scientific Modules</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map(({ to, title, description, icon: Icon, port }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors duration-150 hover:border-accent"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-ink-muted">{port}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                Open Module
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
