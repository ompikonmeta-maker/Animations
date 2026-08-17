---
name: running-report-loader
description: Add the "Running Report" pixel-grid loading indicator for any long-running task — report generation, data export, async job, file processing, a queue row that's currently working — in a React+Tailwind project or plain vanilla HTML/CSS/JS. Produces a 3x3 grid of cells animating a staggered wavefront (three variants: Drive, Dots, Orbit), a shimmering status label, and a live elapsed timer in mono tabular figures. Use this skill whenever the user asks for a loading state, progress indicator, spinner, busy indicator, "still working" indicator, or wants a report/job row to visibly show it's in progress — even if they don't say "pixel grid" or name the component. Also use if the user wants to reuse or port the Running Report loader from one tool/session into another.
---

# Running Report (pixel-grid loader)

A reusable loading-state pattern: a 3×3 grid of tiny cells lights up in a staggered wavefront while a shimmering label and a live elapsed timer report progress. Intentionally monochrome (no accent color) — it's meant to sit quietly next to a filename or row title, not compete with it.

Available in two forms — pick whichever matches the host project:
- **React + Tailwind** — drop-in component, `label`/`variant` props
- **Vanilla HTML/CSS/JS** — no framework or build step required

Both share the exact same timing math, so a variant looks identical in either form.

## The three variants

| Variant | Cell shape | Cycle | Motion |
|---|---|---|---|
| `Drive` | square | 650ms | chevron wavefront sweeps left→right |
| `Dots`  | circle | 650ms | same chevron wavefront as Drive |
| `Orbit` | square | 950ms | a comet laps the 8-cell perimeter; center cell stays dim, never animates |

Default to `Drive` unless the user asks for a specific feel (`Dots` reads softer/rounder, `Orbit` reads more like "processing in a loop" than "moving forward").

## The timing math (don't improvise this — it's what makes the wavefront read correctly)

Grid cells are indexed 0–8, row-major (0,1,2 = top row; 3,4,5 = middle; 6,7,8 = bottom).

**Chevron delay** (used by Drive and Dots) — creates a `>` shape sweeping rightward, with the middle row leading:
```js
const chevron = Array.from({ length: 9 }, (_, i) => {
  const r = Math.floor(i / 3), c = i % 3;
  return (c + Math.abs(r - 1)) * 90; // ms
});
// → [90, 180, 270, 0, 90, 180, 90, 180, 270]
```

**Orbit delay** — walks the perimeter clockwise starting top-left; the center cell (index 4) is excluded and stays permanently dim:
```js
const ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
const orbit = Array.from({ length: 9 }, (_, i) => {
  const k = ORBIT_ORDER.indexOf(i);
  return k === -1 ? null : k * 110; // ms, null = index 4 (center)
});
// → [0, 110, 220, 770, null, 330, 660, 550, 440]
```

`null` means: render the cell at rest (opacity ~0.07, no animation) — never skip rendering the cell itself, or the grid loses its shape.

**Per-variant config:**
```js
const PATTERNS = {
  Drive: { delays: chevron, dur: 650, round: false },
  Dots:  { delays: chevron, dur: 650, round: true  },
  Orbit: { delays: orbit,   dur: 950, round: false },
};
```

The animation duration is deliberately shorter than the full delay sweep (e.g. Drive's max delay is 270ms but the cycle is 650ms) — that overlap is what makes the wavefront feel continuous instead of a single pulse chasing itself.

## Keyframes (define once, globally)

```css
@keyframes pixel-on {
  0%, 100% { opacity: 0.16; transform: scale(0.82); }
  45%      { opacity: 1;    transform: scale(1); }
}
@keyframes shimmer-text {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

Each active cell gets `animation: pixel-on {dur}ms ease-in-out {delay}ms infinite`. Resting cells (delay === null) just get a fixed low opacity, no animation.

## React + Tailwind implementation

```tsx
"use client";
import { useEffect, useState } from "react";

const chevron = Array.from({ length: 9 }, (_, i) => {
  const r = Math.floor(i / 3), c = i % 3;
  return (c + Math.abs(r - 1)) * 90;
});
const ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
const orbit = Array.from({ length: 9 }, (_, i) => {
  const k = ORBIT_ORDER.indexOf(i);
  return k === -1 ? null : k * 110;
});
const PATTERNS: Record<string, { delays: (number | null)[]; dur: number; round: boolean }> = {
  Drive: { delays: chevron, dur: 650, round: false },
  Dots: { delays: chevron, dur: 650, round: true },
  Orbit: { delays: orbit, dur: 950, round: false },
};

function useElapsed() {
  const [ds, setDs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDs((d) => d + 1), 100);
    return () => clearInterval(t);
  }, []);
  const total = ds / 10;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s`;
}

export default function LoadingState({
  label = "Churning",
  variant = "Drive",
}: { label?: string; variant?: string }) {
  const elapsed = useElapsed();
  const { delays, dur, round } = PATTERNS[variant] ?? PATTERNS.Drive;

  return (
    <div className="flex w-fit items-center gap-2.5">
      <span aria-hidden className="grid grid-cols-[repeat(3,4px)] gap-[1.5px]">
        {delays.map((d, i) => (
          <span
            key={i}
            className={`size-[4px] bg-ink ${round ? "rounded-full" : "rounded-[1px]"}`}
            style={{
              opacity: d === null ? 0.07 : 0.15,
              animation: d === null ? "none" : `pixel-on ${dur}ms ease-in-out ${d}ms infinite`,
            }}
          />
        ))}
      </span>
      <span
        className="bg-clip-text text-[13px] font-medium text-transparent"
        style={{
          backgroundImage: "linear-gradient(90deg, var(--ink-3) 35%, var(--ink) 50%, var(--ink-3) 65%)",
          backgroundSize: "200% 100%",
          animation: "shimmer-text 1.4s linear infinite",
        }}
      >
        {label}
      </span>
      <span className="font-mono text-[12px] text-ink-3 tabular-nums">{elapsed}</span>
    </div>
  );
}
```

Requires `--ink` and `--ink-3` CSS variables (grayscale ink tokens) and a `bg-ink` utility resolving to `--ink` — most design-token setups already have these; if not, define them as the app's near-black and dim-gray. Register the two `@keyframes` blocks globally (Tailwind v4: inside `@theme` or a plain `<style>`; Tailwind v3: in the CSS file that's already imported, `tailwind.config` `keyframes` isn't required since these are driven by inline `style`, not utility classes).

## Vanilla HTML/CSS/JS implementation

For non-React projects, render the same 9 cells as `<span>` elements and set `--delay`/`--dur` as inline custom properties instead of a full inline `animation` string — keeps the CSS rule reusable across all cells:

```css
.grid3 { display: grid; grid-template-columns: repeat(3, 4px); gap: 1.5px; }
.cell { width: 4px; height: 4px; background: var(--ink); border-radius: 1px; }
.cell.round { border-radius: 999px; }
.cell.off { opacity: 0.07; }
.cell.on  { opacity: 0.16; animation: pixel-on var(--dur, 650ms) ease-in-out var(--delay, 0ms) infinite; }

.shimmer-label {
  background-image: linear-gradient(90deg, var(--ink-3) 35%, var(--ink) 50%, var(--ink-3) 65%);
  background-size: 220% 100%;
  background-clip: text; -webkit-background-clip: text;
  color: transparent;
  animation: shimmer-text 1.4s linear infinite;
}
.elapsed { font-family: ui-monospace, monospace; font-variant-numeric: tabular-nums; color: var(--ink-3); }
```

```js
function renderGrid(el, pattern) {
  el.innerHTML = "";
  pattern.delays.forEach((d) => {
    const cell = document.createElement("span");
    cell.className = "cell" + (pattern.round ? " round" : "") + (d === null ? " off" : " on");
    if (d !== null) {
      cell.style.setProperty("--delay", d + "ms");
      cell.style.setProperty("--dur", pattern.dur + "ms");
    }
    el.appendChild(cell);
  });
}

function makeElapsed(el) {
  let ds = 0;
  const fmt = () => {
    const total = ds / 10;
    return total < 60 ? total.toFixed(1) + "s" : `${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s`;
  };
  el.textContent = fmt();
  setInterval(() => { ds += 1; el.textContent = fmt(); }, 100);
}
```

A full working page (variant switcher, editable label, reduced-motion toggle, delay-map readout, and a mock "report queue" showing the loader in context) lives at `animations/running-report/demo.html` in this repo — open it directly, or lift the CSS/JS blocks out of it.

## Reduced motion

The spec is: **the grid freezes to its dim resting state, but the elapsed timer keeps ticking** (motion stops, progress information doesn't). Don't just delete the animation — pin the opacity too, or reduced-motion users see a static grid at full brightness instead of at rest:

```css
@media (prefers-reduced-motion: reduce) {
  .cell.on { animation: none !important; opacity: 0.16 !important; transform: none !important; }
  .shimmer-label {
    animation: none !important;
    background-image: none !important;
    -webkit-background-clip: initial !important;
    background-clip: initial !important;
    color: var(--ink-2) !important; /* flat, still legible */
  }
}
```

In React, apply the same rule as a stylesheet class rather than fighting the inline `style` prop — inline styles win over external CSS in specificity, so put the reduced-motion override in a `<style>`/CSS-module rule with `!important`, or check `window.matchMedia("(prefers-reduced-motion: reduce)")` in JS and skip setting the `animation` value at all.

## Gotchas

1. **Don't drop the resting cells.** Orbit's center cell (and any `delay === null` cell) still renders — just dim and unanimated. Skipping it collapses the grid to 8 cells and the shape reads wrong.
2. **`bg-clip-text` needs `text-transparent` too**, and the `-webkit-background-clip` prefix for Safari — omitting either leaves the label showing as a solid block instead of the gradient shimmer.
3. **Cycle duration is intentionally shorter than the delay spread.** If you "fix" this by making `dur` cover the full sweep, you lose the overlapping-fronts look described in the original comment — that's a feature, not a bug to correct.
4. **This component is monochrome by design.** Don't add a color accent to the dots or label; the only color in the whole pattern should come from whatever it's sitting next to (e.g. a status badge elsewhere in the row).
5. **`--ink`/`--ink-3` must exist in the host project.** If the project has no grayscale ink-scale tokens yet, define minimal ones (`--ink`, `--ink-2`, `--ink-3`) rather than hardcoding grays inline, so the loader stays theme-aware (light/dark).

## Example integration prompt

If a user pastes a table/list of async jobs or reports and asks for a "running"/"processing" state on one row, render that row's status cell with this pattern (`variant="Drive"` unless they ask otherwise), wire the `label` prop to whatever status text the app already tracks (e.g. "Generating", "Churning", "Uploading"), and leave completed/queued rows using the app's existing static status styling — this loader replaces only the in-progress state.
