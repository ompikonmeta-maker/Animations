# Running Report

Pixel-grid loading indicator for long-running work (report generation, exports, async jobs). A 3×3 grid of cells animates a staggered wavefront, paired with a shimmering status label and a live elapsed timer in mono tabular figures.

**Variants**
- **Drive** — square cells, chevron wavefront driving left→right
- **Dots** — same wavefront, circular cells
- **Orbit** — a comet lapping the grid perimeter (center cell stays dim)

## Files

- `loading-state.tsx` — original source (React + Tailwind)
- `demo.html` — standalone vanilla HTML/CSS/JS reference implementation with a live inspector (variant switcher, editable label, reduced-motion toggle, delay-map readout). Open directly in a browser.

## Saved as skill

- Project skill: `.claude/skills/running-report-loader/`
- Personal skill: `running-report-loader` (available across sessions)

Ask for "the Running Report loader" or describe a loading/progress indicator and either skill will reproduce this pattern, in React+Tailwind or vanilla JS, with the exact timing math preserved.
