# Reorder Queue

Drag-to-reorder list with a dedicated handle (not full-row drag). Picking up a row lifts it to `1.03×` scale with a shadow and follows the pointer; every other row slides into its new slot over `220ms ease-out` using a FLIP animation. Also reorderable from the keyboard (focus a handle, `↑`/`↓`), with an `aria-live` announcement on every move.

## Files

- `demo.html` — standalone vanilla HTML/CSS/JS reference implementation (Pointer Events, no libraries). Content is a mock pasteurizer batch queue; a live "current order" readout on the side proves the drag writes back to real state, not just a visual reorder.

## Saved as skill

- Project skill: `.claude/skills/reorder-queue/`
- Personal skill: `reorder-queue`

Pairs well with [`workspace-shell`](../workspace-shell/) (same radius/shadow tokens) and can sit inside a [`sidebar-nav`](../sidebar-nav/)-style panel or a work-area card.
