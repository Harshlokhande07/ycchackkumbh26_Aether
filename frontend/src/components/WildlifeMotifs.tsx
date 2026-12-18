/* Minimalist wildlife & botanical SVG motifs for GENETIC RESCUE OS */

export function ElephantSilhouette({ className = 'h-10 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 38V24c0-8 6-14 15-14h10c7 0 12 5 12 12v4c0 2 1.5 3.5 3.5 3.5 1.5 0 2.5-1 2.5-2.5v-3M44 22c2.5 0 4.5 2 4.5 4.5S46.5 31 44 31M14 38h5v-9h4v9h5v-8c2 .5 4 .5 6 0v8h5v-9h4v9h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TigerSilhouette({ className = 'h-10 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 20c4-4 9-5 14-4l16 1c6 0 11-4 15-4 3 0 5 2 6 4l3 1-2 4h-4l-2 5v11h-4V29l-6-1-3 10h-4l2-11-12-1-4 12h-4l2-11c-3-1-6-1-9 1l-3 10h-4l2-13c-2-2-2-4 1-5ZM26 17v4M32 17v5M38 17v4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DeerSilhouette({ className = 'h-10 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 42V28c0-3 2-5 5-5h12c3 0 5-2 6-5l2-7m0 0-3-5m3 5 4-4m-4 4 3 2M16 42h4V30h12v12h4V28m-18-5-3-3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BirdFlightMotif({ className = 'h-8 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 18c4-5 9-5 12 0 3-5 8-5 12 0M32 11c3-4 7-4 9 0 2-4 6-4 9 0M44 22c2.5-3 5.5-3 7.5 0 2-3 5-3 7.5 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BotanicalLeafMotif({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 28C8 15 17 7 29 7c0 12-8 21-21 21Zm0 0 13-13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DnaHelixAccent({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M11 6c0 6 14 6 14 12s-14 6-14 12M25 6c0 6-14 6-14 12s14 6 14 12M13 10h10M13 26h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
