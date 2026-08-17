---
name: delayed-tooltip
description: Add a hover/focus tooltip that waits ~400ms before appearing (so a pointer just passing over doesn't trigger it) and disappears instantly on leave, fading and scaling in from the anchor edge with a small arrow. Use this skill whenever the user asks for a tooltip, hover hint, hover label, or wants icon-only buttons to disclose their name/purpose on hover — especially if they mention a delay, "don't show it instantly", or complain a tooltip currently "flickers" or "pops instantly". Also use to reuse or port this exact tooltip pattern from one tool/session into another, or if given a tooltip snippet that has the delay/timer logic but is missing positioning, pointer-events, or accessibility — this skill supplies the missing pieces.
---

# Delayed Tooltip

The interaction: hover or keyboard-focus a trigger, wait 400ms, the label fades + scales in over 150ms from the edge closest to the trigger. Move away (or blur) and it's gone instantly — no hide delay. That asymmetry is deliberate and worth keeping: a show delay stops tooltips firing for every pointer that merely crosses the trigger on its way elsewhere; an instant hide keeps the UI from feeling laggy or "sticky" once the user has moved on.

A common starting point for this component (e.g. pasted from another project) gets the timer logic right but stops there — no positioning, no arrow, no keyboard support. Those aren't optional polish, they're the parts that make it function as a tooltip at all. A full reference build is at `reference/demo.html` next to this file.

## The timer logic (usually already correct, keep as-is)

```jsx
const [show, setShow] = useState(false);
const timer = useRef(null);

const onEnter = () => { timer.current = setTimeout(() => setShow(true), 400); };
const onLeave = () => { clearTimeout(timer.current); setShow(false); };
```
`clearTimeout` on leave is what prevents a tooltip from appearing *after* the pointer has already left — without it, a quick hover-and-leave inside the 400ms window would still pop the tooltip up a moment later with nothing to anchor it to. Also clear the timer in a cleanup effect (`useEffect(() => () => clearTimeout(timer.current), [])`) so an unmount mid-delay doesn't try to `setState` on a gone component.

## What's actually required beyond the timer

**1. Real positioning.** A tooltip that isn't `position: absolute` just renders inline in the document — it pushes layout around instead of floating over it.
```css
.tooltip-wrap { position: relative; display: inline-flex; }
.tooltip {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 9px);              /* placement: top. For bottom placement: top: calc(100% + 9px) */
  transform-origin: bottom center;        /* placement: top. For bottom: top center */
  transform: translateX(-50%) scale(0.85);
  opacity: 0;
  transition: opacity .1s, transform .1s;
}
.tooltip-wrap.show .tooltip {
  opacity: 1;
  transform: translateX(-50%) scale(1);
  transition: opacity .15s, transform .15s;   /* slower on the way in than the way out */
}
```
Setting `transform-origin` to the anchor-facing edge (not the default center) makes the scale-in read as growing *out of* the trigger instead of just materializing in place — small detail, big difference in how physical it feels.

**2. `pointer-events: none` on the bubble, always** (not just while hidden). The tooltip is inert text; without this, moving the mouse onto the tooltip itself (easy to do, since it sits right above the trigger) fires a `mouseleave` on the trigger and the tooltip vanishes out from under the cursor.

**3. An arrow**, so the label reads as attached to a specific element rather than a floating caption:
```css
.tooltip-arrow { position: absolute; width: 7px; height: 7px; background-color: inherit; }
.tooltip.placement-top .tooltip-arrow { bottom: -3px; left: 50%; transform: translateX(-50%) rotate(45deg); }
```

**4. Keyboard parity.** Hover-only tooltips leave keyboard users with zero disclosure for icon-only controls. Trigger the same show/hide on focus:
```jsx
<div onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter} onBlur={onLeave} tabIndex={-1}>
```
(Vanilla: bind to `focusin`/`focusout` on the wrapper — those bubble, unlike `focus`/`blur`.) Also dismiss on `Escape`, and connect the two elements with `aria-describedby` pointing at the tooltip's `id` so screen readers announce it.

## The disabled-button trap

A `disabled` button/input does not dispatch mouse or focus events **at all** — not `mouseenter`, not on itself or (in several browsers) even bubbled to ancestors the way you'd expect. Wrapping a disabled button in a `.tooltip-wrap` and hoping hover "bubbles up" from it is a common bug: the tooltip that's most needed (explaining *why* something is disabled) is exactly the one that silently never fires.

Fix: give the disabled element `pointer-events: none` in CSS. That removes it from hit-testing, so the browser's hit test falls straight through to the wrapper underneath, which — being a plain enabled `div`/`span` — receives `mouseenter`/`mouseleave` normally:
```css
button[disabled] { pointer-events: none; }
```
```html
<span class="tooltip-wrap" data-tooltip="Requires admin role to delete a production batch">
  <button disabled>…</button>
  <span class="tooltip">…</span>
</span>
```

## Placement variants

Support at least `top` (default) and `bottom` via a modifier class or prop — anything near the top edge of its container (a card header, a sticky toolbar) needs `bottom` or the tooltip renders partly off-screen/behind other chrome. Flip the `top`/`bottom` and `transform-origin` pair together; don't change one without the other or the scale-in animates from the wrong edge.

## Gotchas

1. **Don't add a hide delay "for symmetry."** It feels natural to mirror the show delay, but an instant hide is what makes the tooltip feel responsive once attention has moved on — this is a deliberate asymmetry, not an oversight to "fix."
2. **`transition` duration differs show vs. hide on purpose** (150ms in, 100ms out in the reference) — entrances can afford to be a touch slower than exits; a fast exit reads as snappier even though the numbers are close.
3. **Long labels need `white-space: nowrap`** on the bubble, or the tooltip wraps to the trigger's width instead of sizing to its own content.
4. **z-index matters more than it looks like it should** — tooltips routinely sit inside cards, toolbars, or tables that also set `z-index`/`overflow: hidden` for their own reasons; give the tooltip a high `z-index` and make sure no ancestor between it and the page has `overflow: hidden` clipping it.
5. **`prefers-reduced-motion`: keep the tooltip functional, drop the scale.** Don't hide it or make it instant-appear (that removes the intentional delay, which is a UX debounce, not decoration) — just shorten the transition and skip the scale transform, going straight opacity 0→1.
