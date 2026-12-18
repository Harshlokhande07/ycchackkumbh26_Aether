# GENETIC RESCUE OS — Design System (`frontend/docs/DESIGN.md`)

Inspired by the **Vantara ("Every Life Matters")** conservation editorial aesthetic: warm ivory surfaces, deep obsidian charcoal navigation/pill accents, refined serif display headings, and high-contrast scientific data tokens.

## 1. Color Palette (CSS Variables)

| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#FAF8F3` | Main page background (Warm Ivory) |
| `--bg-surface` | `#FFFFFF` | Primary card background |
| `--bg-surface-muted` | `#F3EFE6` | Subtle inset panels & table headers |
| `--bg-sidebar` | `#1B1915` | Sidebar & dark pill button surface (Obsidian Charcoal) |
| `--bg-sidebar-elevated` | `#28241E` | Active nav item & sidebar footer |
| `--text-primary` | `#1B1915` | Primary headings & body copy |
| `--text-secondary` | `#5E584E` | Descriptions & secondary labels |
| `--text-muted` | `#8A8275` | Captions & metadata |
| `--text-inverse` | `#FAF8F3` | Text on dark obsidian surfaces |
| `--border-subtle` | `#E6E0D4` | Card & input borders |
| `--accent-primary` | `#2E5A3E` | Primary conservation green accent |
| `--accent-primary-hover` | `#234730` | Hover state for primary green |
| `--accent-primary-soft` | `#EAF2EC` | Soft green badge/highlight background |
| `--accent-science` | `#0F766E` | Scientific teal for secondary metrics & charts |
| `--status-up` | `#15803D` | Healthy / UP status |
| `--status-warn` | `#B45309` | Degraded / DEMO DATA badge |
| `--status-error` | `#B91C1C` | Error banner & DOWN status |

## 2. Typography

- **Display / Headings (`font-serif`):** `Cormorant Garamond`, Georgia, serif
- **UI / Body (`font-sans`):** `Plus Jakarta Sans`, system-ui, sans-serif
- **Sequences / Coordinates (`font-mono`):** `JetBrains Mono`, ui-monospace, monospace

## 3. Component Geometry & Spacing

- **Cards:** `rounded-2xl` (`16px`), `1px solid var(--border-subtle)`, `bg-surface`, generous `p-6` padding.
- **Primary Actions:** Pill buttons (`rounded-full`), `px-5 py-2.5`, high contrast (`bg-sidebar text-inverse` or `bg-accent text-inverse`).
- **Inputs:** `rounded-xl`, `border-subtle`, focus ring in `accent-primary`.
- **Motion:** Minimal CSS transitions only (`transition-colors duration-150`).
