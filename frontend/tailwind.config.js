/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        sand: 'var(--bg-sand)',
        'pill-dark': 'var(--bg-pill-dark)',
        ink: 'var(--text-primary)',
        'ink-secondary': 'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',
        'ink-inverse': 'rgb(var(--text-inverse-rgb) / <alpha-value>)',
        line: 'var(--border-subtle)',
        accent: 'var(--accent-primary)',
        'accent-soft': 'var(--accent-primary-soft)',
        sage: 'var(--accent-sage)',
        'status-up': 'var(--status-up)',
        'status-warn': 'var(--status-warn)',
        'status-error': 'var(--status-error)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
