import {
  Activity,
  ArrowRight,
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
import { DemoBadge, ErrorBanner, LoadingState, PageHeader } from '../components/StatusStates';
import {
  BirdFlightMotif,
  BotanicalLeafMotif,
  DeerSilhouette,
  DnaHelixAccent,
  ElephantSilhouette,
  TigerSilhouette,
} from '../components/WildlifeMotifs';
import { useRunHistory } from '../context/RunHistoryContext';
import { getHealth } from '../services/api';
import type { HealthResponse } from '../types/api';

const MODULE_CARDS = [
  {
    to: '/genomics',
    title: 'Comparative Genomics',
    description: 'Pairwise FASTA alignment and SNP/indel coordinate detection.',
    icon: GitCompare,
    motif: DnaHelixAccent,
  },
  {
    to: '/crispr',
    title: 'CRISPR Safety Designer',
    description: 'NGG PAM scanning, guide scoring, and off-target mismatch ranking.',
    icon: Scissors,
    motif: TigerSilhouette,
  },
  {
    to: '/population',
    title: 'Rescue Simulator',
    description: 'Multi-generation heterozygosity, inbreeding F, and extinction risk.',
    icon: Users,
    motif: DeerSilhouette,
  },
  {
    to: '/rewilding',
    title: 'Ecological Rewilding',
    description: 'Habitat suitability projection under warming scenarios.',
    icon: Compass,
    motif: BotanicalLeafMotif,
  },
] as const;

export function OverviewPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { stats, activities } = useRunHistory();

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

  const statTiles = [
    {
      label: 'Sequences Analyzed',
      value: stats.sequencesAnalyzed !== null ? String(stats.sequencesAnalyzed) : 'No runs yet',
    },
    {
      label: 'Guides Evaluated',
      value: stats.guidesEvaluated !== null ? String(stats.guidesEvaluated) : 'No runs yet',
    },
    {
      label: 'Simulation Status',
      value: stats.simulationStatus ?? 'No runs yet',
    },
    {
      label: 'Habitat Summary',
      value: stats.habitatSummary ?? 'No runs yet',
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="GENETIC RESCUE OS · CONSERVATION RESEARCH"
        title="Comparative Genomics & Genetic Rescue"
        description="Unified biodiversity research workspace connecting comparative genomics, CRISPR safety ranking, population rescue modeling, and ecological rewilding."
        badge={
          <div className="hidden items-center gap-3 text-accent/70 sm:flex" aria-hidden="true">
            <BirdFlightMotif className="h-7 w-12 text-sage" />
            <ElephantSilhouette className="h-9 w-11 text-accent" />
          </div>
        }
      />

      {/* 4 Module Cards Grid */}
      <section aria-label="Scientific modules" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODULE_CARDS.map(({ to, title, description, icon: Icon, motif: Motif }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-accent/50 hover:bg-accent-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas text-accent">
                  <Icon className="h-4 w-4" />
                </div>
                <Motif className="h-7 w-8 text-sage/60 transition-colors group-hover:text-accent" />
              </div>
              <h2 className="font-serif text-xl font-medium text-ink">{title}</h2>
              <p className="mt-1.5 text-xs leading-[1.6] text-ink-secondary">{description}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              Open module
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </section>

      {/* System Health Card */}
      <section
        aria-labelledby="system-health-heading"
        className="rounded-2xl border border-line bg-surface p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-accent" />
            <h2 id="system-health-heading" className="font-serif text-2xl font-medium text-ink">
              System Health
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              void loadHealth();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-4 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-sand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {loading && <LoadingState message="Checking Java gateway and Python engines..." />}

        {!loading && error && (
          <ErrorBanner
            message={`Gateway unreachable: ${error}`}
            onRetry={() => {
              void loadHealth();
            }}
          />
        )}

        {!loading && !error && health && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-ink-secondary">Gateway Status:</span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  health.status === 'UP'
                    ? 'bg-accent-soft text-status-up'
                    : 'bg-sand text-status-warn'
                }`}
              >
                {health.status}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(health.engines).map(([name, status]) => {
                const isUp = status === 'UP';
                return (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3"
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

      {/* Summary Stat Tiles */}
      <section aria-label="Session summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statTiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              {tile.label}
            </p>
            <p className="mt-2 font-mono text-base font-medium text-ink">{tile.value}</p>
          </div>
        ))}
      </section>

      {/* Recent Activity */}
      <section aria-labelledby="recent-activity-heading" className="rounded-2xl border border-line bg-surface p-6">
        <h2 id="recent-activity-heading" className="mb-4 font-serif text-2xl font-medium text-ink">
          Recent Activity
        </h2>
        {activities.length === 0 ? (
          <p className="text-sm text-ink-muted">No runs recorded yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {activities.map((act) => (
              <li key={act.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium capitalize text-ink">
                    {act.module}
                  </span>
                  <span className="text-ink-secondary">{act.summary}</span>
                  {act.demo && <DemoBadge />}
                </div>
                <span className="font-mono text-xs text-ink-muted">
                  {act.executionTimeMs} ms · {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
