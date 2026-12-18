import { AlertCircle, FlaskConical, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, badge }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
      {badge && <div className="shrink-0">{badge}</div>}
    </header>
  );
}

export function DemoBadge() {
  return (
    <span
      data-testid="demo-badge"
      className="inline-flex items-center gap-1.5 rounded-full border border-status-warn/30 bg-surface-muted px-3 py-1 text-xs font-semibold uppercase tracking-wider text-status-warn"
    >
      <FlaskConical className="h-3.5 w-3.5" />
      DEMO DATA
    </span>
  );
}

export function LoadingState({ message = 'Running computation...' }: { message?: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-6 text-sm text-ink-secondary"
    >
      <Loader2 className="h-5 w-5 animate-spin text-accent" />
      <span>{message}</span>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-status-error/30 bg-status-error/5 p-4 text-sm text-status-error"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface-muted/60 p-8 text-center">
      <p className="font-serif text-xl font-medium text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-secondary">{description}</p>
    </div>
  );
}
