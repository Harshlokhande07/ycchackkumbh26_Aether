# GENETIC RESCUE OS — Design System (`frontend/docs/DESIGN.md`)

Warm organic-luxury conservation editorial design system inspired by the attached Vantara references.

## 1. Color Palette (CSS Variables)

| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F9F6F0` | Primary parchment / off-white canvas |
| `--bg-surface` | `#FFFFFF` | Clean flat card surface |
| `--bg-sand` | `#E3D5C3` | Active / highlighted card & accordion surface |
| `--bg-pill-dark` | `#141210` | Primary dark pill buttons & active filter chips |
| `--glass-pill-dark` | `rgba(28, 25, 23, 0.78)` | Floating pill header over dark photography |
| `--glass-pill-light` | `rgba(118, 113, 106, 0.85)` | Floating pill header over parchment & floating utility button |
| `--text-primary` | `#1C1917` | Primary text & headings (deep charcoal / espresso) |
| `--text-secondary` | `#3F3A36` | Secondary / body copy |
| `--text-muted` | `#6E675F` | Subtle captions & metadata |
| `--text-inverse` | `#FFFFFF` | Crisp white text on dark pills & glass header |
| `--border-subtle` | `#C9BFA9` | Hairline borders & pill outlines |
| `--accent-primary` | `#2E5A3E` | Conservation green status / scientific highlight |
| `--accent-primary-soft` | `#EAF2EC` | Soft green status pill |
| `--status-up` | `#15803D` | Healthy / UP status |
| `--status-warn` | `#B45309` | Degraded / DEMO DATA badge |
| `--status-error` | `#B91C1C` | Error banner & DOWN status |

## 2. Typography & Tokens

- **Display & Section Headings (`font-serif`):** `Cormorant Garamond`, Georgia, serif, tight tracking (`-0.02em`)
- **Eyebrows & Filter Headers:** Tracked-out uppercase sans (`tracking-[0.16em]`, `text-xs`)
- **Body & UI Controls (`font-sans`):** `Plus Jakarta Sans`, system-ui, sans-serif, `leading-[1.6]`
- **Sequences & Coordinates (`font-mono`):** `JetBrains Mono`, ui-monospace, monospace
- **Elevation:** Flat surfaces relying on `#F9F6F0` vs `#E3D5C3` contrast and `1px solid #C9BFA9` hairline borders (no heavy drop shadows).
