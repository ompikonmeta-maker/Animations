---
name: reorder-queue
description: Add drag-to-reorder to a list, using a dedicated drag handle (not full-row drag). The held row lifts to 1.03x scale with a shadow and follows the pointer; every other row slides smoothly into its new slot over 220ms ease-out via a FLIP animation, with the order committed back to real state on drop. Includes keyboard reordering (arrow keys on a focused handle) and screen-reader announcements. Use this skill whenever the user asks to reorder, re-prioritize, drag-and-drop sort, or rank a list of rows/cards/tasks — even if they just say "let users drag items to reorder this list" without mentioning a handle, lift, or FLIP by name. Also use to reuse or port this exact drag-reorder pattern from one tool/session into another.
---

# Reorder Queue (drag-to-reorder with a handle)

A vanilla Pointer Events implementation of the "lift, drag, slide" reorder pattern — no library (no Sortable.js, no dnd-kit). Works with mouse, touch, and pen, plus a keyboard fallback.

**The feel, in three parts:**
1. **Pick up** — press the handle, the row instantly lifts to `scale(1.03)` with a stronger shadow and detaches from normal flow to follow the pointer.
2. **Cross a neighbor** — the moment the held row's center passes another row's center, that row (and everything between old/new position) slides into its new slot over **220ms ease-out**. The held row itself does *not* animate during this — it's pinned to the pointer.
3. **Drop** — release, and the held row animates from wherever the pointer left it into its final slot (same 220ms ease-out, scale back to 1), *then* rejoins normal document flow.

A full working reference is at `reference/demo.html` next to this file.

## Why a placeholder, not just DOM-reordering the row itself

The tempting shortcut is to move the actual row element in the DOM as soon as it crosses a neighbor, and let its `transform` carry it the rest of the way to the pointer. That's the wrong model — the moment you reparent the row that's *being driven by the pointer*, its new resting position (from `getBoundingClientRect`) no longer matches where the pointer is, and you get a visible jump.

The pattern that avoids this: the held row leaves the flow entirely (`position: absolute`, positioned via `top` + a `transform: translateY(pointerDelta)`) and a lightweight **placeholder** — a plain div sized to match — takes its place in the list. All the reorder logic during drag operates on the placeholder, not the row:

```js
const placeholder = document.createElement("div");
placeholder.className = "row placeholder";
placeholder.style.height = height + "px";
row.parentNode.insertBefore(placeholder, row);

row.classList.add("dragging");
row.style.position = "absolute";
row.style.top = startTop + "px";     // fixed reference point
row.style.width = width + "px";
row.style.zIndex = "50";
row.style.transform = "scale(1.03)"; // the lift, applied immediately on pick-up
```

On every `pointermove`, only the transform changes — `top` never does:
```js
row.style.transform = `translateY(${dy}px) scale(1.03)`; // dy = pointer delta since pick-up
```

## The FLIP step — why "the other rows slide" actually works

FLIP = First, Last, Invert, Play. Whenever the placeholder needs to move to a new index (because the dragged row's center crossed a neighbor), do this to every *other* row:

```js
function flipOthers(mutate) {
  const others = [...list.querySelectorAll(".row:not(.dragging)")];
  const first = new Map(others.map((el) => [el, el.getBoundingClientRect()])); // First

  mutate(); // e.g. list.insertBefore(placeholder, targetEl) — the actual DOM move

  others.forEach((el) => {
    const before = first.get(el);
    const after = el.getBoundingClientRect(); // Last
    const dy = before.top - after.top;         // Invert
    if (dy) {
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px)`;
      requestAnimationFrame(() => {           // Play
        el.style.transition = "transform 220ms ease-out";
        el.style.transform = "";
      });
    }
  });
}
```

Measure everyone's position *before* the DOM change, make the change, then for anyone whose position moved, snap them (via transform, no transition) back to where they visually still are, and immediately schedule a transition to `transform: none` on the next frame. The browser paints the "snapped back" frame first, then animates forward — that's what makes it read as a slide instead of a jump. The `requestAnimationFrame` wrapper is required; setting the transition and clearing the transform in the same synchronous block gets batched by the browser and skips the animation entirely.

## Deciding when to move the placeholder

Compare the dragged row's *center* (not its top edge) against each other row's center, and insert the placeholder before the first row whose center is now below the dragged row's center:

```js
const centerY = startTop + dy + height / 2;
let targetEl = null;
for (const sib of list.querySelectorAll(".row:not(.dragging)")) {
  if (sib === placeholder) continue;
  const top = relTop(sib);
  const h = sib.getBoundingClientRect().height;
  if (centerY < top + h / 2) { targetEl = sib; break; }
}
// no targetEl found → dragged row is below everything → move placeholder to the end
```
Using centers (not edges) is what prevents flicker right at a boundary — with edges, the placeholder would jump back and forth every time the pointer sits exactly between two rows.

## Dropping

On release, animate the *row itself* (not the placeholder) from its current pointer-driven position to the placeholder's final rect, then swap it back into flow:

```js
const targetTop = relTop(placeholder);
row.style.transition = "transform 220ms ease-out, box-shadow 220ms ease-out";
row.style.transform = `translateY(${targetTop - startTop}px) scale(1)`; // settle + un-lift
row.classList.remove("dragging");

row.addEventListener("transitionend", () => {
  list.insertBefore(row, placeholder);
  placeholder.remove();
  row.style.position = row.style.top = row.style.left = row.style.width = row.style.zIndex = "";
  row.style.transform = row.style.transition = "";
  order = [...list.querySelectorAll(".row")].map((r) => r.dataset.id); // commit real state
}, { once: true });
```
Committing `order` from the live DOM (rather than tracking index math throughout the drag) is deliberate — the DOM is already the source of truth for position by the time you get here, so re-deriving from it can't drift out of sync with what the user visually sees.

## Handle-only dragging

Bind the `pointerdown` listener to the handle, not the row, and call `handle.setPointerCapture(e.pointerId)` — that's what keeps receiving `pointermove`/`pointerup` even if the pointer strays outside the handle's bounds mid-drag (it will, constantly). Give the handle `touch-action: none` or touch dragging fights the page's own scroll gesture. Keep everything else in the row (title, tags, buttons) untouched by drag listeners — that's the entire point of a handle over full-row drag.

## Keyboard reordering (don't skip this)

Drag-and-drop with no keyboard equivalent is a common, avoidable accessibility gap. Give the handle `role`/label as a button, and handle arrow keys directly — reuse the same `flipOthers` helper for the animation, just swap with the adjacent element instead of computing a pointer position:

```js
list.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  const handle = e.target.closest(".handle");
  if (!handle) return;
  e.preventDefault();
  const row = handle.closest(".row");
  const rows = [...list.querySelectorAll(".row")];
  const idx = rows.indexOf(row);
  const swapIdx = idx + (e.key === "ArrowUp" ? -1 : 1);
  if (swapIdx < 0 || swapIdx >= rows.length) return;
  flipOthers(() => list.insertBefore(row, e.key === "ArrowUp" ? rows[swapIdx] : rows[swapIdx].nextSibling));
  handle.focus(); // DOM move can drop focus — reclaim it
  // update order + announce, same as the drop handler
});
```
Pair it with an `aria-live="polite"` region and announce `"<item> moved to position X of N."` on every move (drag drop *and* keyboard) — screen reader users get no other feedback that anything happened.

## Gotchas

1. **Don't skip the pick-up lift.** Applying `scale(1.03)` only after the pointer has moved some threshold makes the interaction feel laggy. Lift immediately in the `pointerdown` handler — a handle exists only to be dragged, so there's no accidental-click concern that would justify a movement threshold.
2. **`getBoundingClientRect()` is viewport-relative; the list may scroll.** Compute a helper that subtracts the container's rect and adds `container.scrollTop`, and use it everywhere (placeholder height, drop target, FLIP), not just once — mixing viewport-relative and container-relative numbers is the most common source of "the row is a few pixels off" bugs.
3. **`transition: none` before you snap, always.** Every FLIP step and every placeholder-move must set `transition: none` before setting the inverted transform, or the "snap back" itself animates and you get a stutter instead of a clean slide.
4. **One dragged row at a time** — this pattern assumes a single active pointer/drag. If the row list can also respond to other pointer-driven interactions (e.g. swipe-to-delete), gate them on `!list.querySelector(".dragging")`.
5. **`prefers-reduced-motion`: keep the lift, drop the slide.** The 1.03 scale + shadow is a state indicator (which row is being held), not decorative motion — leave it. What should go is the 220ms transition itself: set `transition: none` on rows under `@media (prefers-reduced-motion: reduce)` so reordering still works, just without the animated slide.
