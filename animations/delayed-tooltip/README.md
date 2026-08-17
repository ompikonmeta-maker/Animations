# Delayed Tooltip

Hover/focus tooltip that waits 400ms before appearing (long enough to ignore a pointer just passing through) and hides instantly on leave. Fades + scales in from the anchor edge over 150ms, has an arrow, and is keyboard/screen-reader accessible.

The original snippet supplied had the delay logic right but was missing everything that makes a floating tooltip actually work: absolute positioning, `pointer-events: none`, an arrow, keyboard focus support, and a fix for the classic bug where a `disabled` button never fires the hover events needed to trigger its own tooltip. See `SKILL.md` for the full breakdown.

## Files

- `DelayedTooltip.jsx` — the original snippet exactly as supplied (kept for reference; incomplete on its own)
- `demo.html` — standalone vanilla HTML/CSS/JS reference implementation, complete and working: icon toolbar with top-placement tooltips, a bottom-placement example, and a disabled button with an explanatory tooltip

## Saved as skill

- Project skill: `.claude/skills/delayed-tooltip/`
- Personal skill: `delayed-tooltip`
