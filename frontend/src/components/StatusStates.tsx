import { AlertCircle, FlaskConical, Loader2, RotateCcw } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, badge }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-[1.6] text-ink-secondary">{description}</p>
      </div>
      {badge && <div className="shrink-0">{badge}</div>}
    </header>
  );
}

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
}

export function PrimaryButton({
  children,
  loading = false,
  loadingLabel,
  disabled,
  className = '',
  ...rest
}: PrimaryButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors duration-150 hover:bg-pill-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
    </button>
  );
}

export function DemoBadge() {
  return (
    <span
      data-testid="demo-badge"
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink"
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
      aria-label={message}
      className="space-y-3 rounded-2xl border border-line bg-surface p-6"
    >
      <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
        <Loader2 className="h-4 w-4 animate-spin text-ink" />
        <span>{message}</span>
      </div>
      <div className="h-4 w-1/3 animate-pulse rounded bg-sand/70" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-sand/50" />
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-status-error/40 bg-surface p-4 text-sm text-status-error"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-4 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-sand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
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
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 text-xs leading-[1.6] text-ink-muted">{description}</p>
    </div>
  );
}
