# Design: LiteReach

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial (app screens: `--scope app`)
- Depth: restyle (kept brand navy `#102D50`, turquoise `#29C5B5`, and sidebar + topbar shell)
- Theme: brand-editorial (archival paper, scholarly serif display, crisp sans UI, hairline rules)
- Axes: light-tinted/roman-serif/cool-turquoise · posture: restrained

## Tokens
`css/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.5% 0.006 245);
  --color-paper-2: oklch(94.5% 0.010 245);
  --color-paper-3: oklch(91.5% 0.014 245);
  --color-surface: oklch(99.2% 0.003 245);
  --color-ink: oklch(21% 0.04 250);
  --color-ink-2: oklch(34% 0.035 250);
  --color-muted: oklch(48% 0.025 245);
  --color-rule: oklch(88% 0.015 245);
  --color-navy: #102D50;
  --color-navy-hover: #1A3F6B;
  --color-blue: #1677B8;
  --color-accent: #29C5B5;
  --color-accent-dark: #1F9E91;
  --color-accent-ink: #09223B;
  --color-focus: #1677B8;
  --font-display: "Newsreader", Georgia, serif;
  --font-body: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 12px;
  --rule-hair: 1px;
  --shadow-sm: 0 1px 2px oklch(20% 0.02 250 / 0.06);
  --shadow-md: 0 8px 20px oklch(20% 0.02 250 / 0.08);
  --shadow-lg: 0 16px 36px oklch(20% 0.02 250 / 0.12);
}
```
The spacing scale, type scale, easings, and durations live in `css/tokens.css`.

## Controls
- Primary: `--color-accent` fill with `--color-accent-ink` text (high contrast) or `--color-navy` fill with `--color-on-navy` text · `--radius-sm` · 40px app UI height
- Secondary: transparent or `--color-surface` with `1px solid var(--color-rule)` · same radius and height

## Motion
- Character: calm; state transitions only (`--dur-micro`, `--dur-short`); under `prefers-reduced-motion: reduce` all animations and transitions collapse.

## Exports
`css/tokens.css` and `css/base.css` in this project.
