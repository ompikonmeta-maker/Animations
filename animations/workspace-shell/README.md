# Workspace Shell

Layout system for a desktop tool/dashboard: a fixed-height stage capped at FHD width (1920px) that shrinks to fit smaller screens, floating panels (frosted-glass sidebar + opaque work-area cards) over an animated aurora/mesh background, a uniform two-tier radius system, and independent auto-hiding scroll per region.

**Spec**
1. Width maxes out at FHD (1920px) and shrinks to fit smaller screens; height always tracks the viewport.
2. Left panel floats — gutter margin on every side, never flush.
3. One radius system everywhere: cards `16px`, controls `11px` (fully circular elements are their own thing, not part of this scale).
4. Sidebar is frosted glass (`backdrop-filter` blur + transparency) with a solid fallback for browsers/contexts without support; work-area cards float opaque; every scrollable region scrolls independently with an auto-hiding scrollbar.
5. Aurora/mesh background in both light and dark, saturated enough that the frost is actually visible.

## Files

- `demo.html` — full standalone reference build (includes the sidebar nav wired in, plus a mock "Agent tasks" work area). Open directly in a browser. Has a HUD in the top-right for reviewing: Light/Dark toggle, Frost/No-frost-fallback toggle.

## Saved as skill

- Project skill: `.claude/skills/workspace-shell/`
- Personal skill: `workspace-shell`

Pairs with [`sidebar-nav`](../sidebar-nav/) for the panel content, and can host [`running-report-loader`](../running-report/) for in-progress row states.
