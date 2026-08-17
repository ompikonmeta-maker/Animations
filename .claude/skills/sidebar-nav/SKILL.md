---
name: sidebar-nav
description: Add a workspace sidebar navigation panel — workspace switcher row, quick search with a keyboard-shortcut hint, an accent "New task"-style action with a pop-in count badge, and grouped nav items with a hover-pill highlight that slides smoothly between items — in React+Tailwind or plain vanilla HTML/CSS/JS. Use this skill whenever the user asks for a sidebar, nav rail, workspace switcher, or a list of nav items where the active/hover state should animate/slide instead of just toggling a background color. Also use if the user wants to reuse or port this exact sidebar from one tool/session into another. Pairs with the workspace-shell skill for the floating frosted-glass panel chrome — use that one too if the sidebar needs to look like it's floating over a background.
---

# Sidebar Nav

A workspace sidebar's content and interaction layer: switcher row → quick search → accent action → grouped nav list with a sliding hover-pill highlight.

## The sliding hover-pill (the part worth getting right)

The highlight behind the hovered/active nav item isn't a CSS `:hover` background — it's one shared element that animates its `top`/`height` to match whichever item is currently hovered (falling back to the active item when nothing's hovered). That's what makes it *slide* between items instead of popping.

**React:**
```tsx
const [box, setBox] = useState<{ top: number; height: number } | null>(null);
const navRef = useRef<HTMLDivElement>(null);
const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

useLayoutEffect(() => {
  const container = navRef.current;
  const target = itemRefs.current[hovered ?? active];
  if (!container || !target) return;
  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  setBox({ top: targetRect.top - containerRect.top, height: targetRect.height });
}, [hovered, active]);
```
```tsx
<span
  aria-hidden
  className="pointer-events-none absolute inset-x-0 rounded-[7px] bg-hover"
  style={{
    top: box?.top ?? 0,
    height: box?.height ?? 0,
    opacity: box ? 1 : 0,
    transition: "top 220ms cubic-bezier(0.23,1,0.32,1), height 220ms cubic-bezier(0.23,1,0.32,1), opacity 150ms ease",
  }}
/>
```
Use `useLayoutEffect`, not `useEffect` — measuring after paint causes a visible one-frame snap on first render.

**Vanilla JS** (same technique, imperative):
```js
function movePill(key) {
  const target = navList.querySelector('.nav-item[data-key="' + key + '"]');
  if (!target) { navPill.style.opacity = 0; return; }
  const listRect = navList.getBoundingClientRect();
  const r = target.getBoundingClientRect();
  navPill.style.top = (r.top - listRect.top) + "px";
  navPill.style.height = r.height + "px";
  navPill.style.opacity = 1;
}
navList.addEventListener("mouseenter", (e) => {
  const item = e.target.closest && e.target.closest(".nav-item");
  if (item) movePill(item.dataset.key);
}, true);                                         // capture: needed since mouseenter doesn't bubble
navList.addEventListener("mouseleave", () => movePill(activeKey)); // reset to active item
```
The `.nav-pill` element is `position: absolute; inset-x: 0;` inside a `position: relative` list container, with `transition: top …, height …, opacity …` — never `transition: all`, or unrelated property changes (like a color change on the active label) get caught in the same easing curve. A full working version is in `reference/demo.html` (nav list section) alongside the panel it lives in.

## Structure

1. **Workspace switcher row** — square initial-letter mark + name/subtitle + chevron. Its own hover state, separate from the nav list below.
2. **Quick search** — icon + text input + a `kbd`-styled key hint (e.g. `/`) right-aligned. Purely a visual affordance unless the host app wires an actual `/`-to-focus shortcut — if it does, `preventDefault` only when focus isn't already inside a text input.
3. **Accent action** ("New task" or equivalent) — full-width row, accent-colored label, small circular icon badge. On click here, the pattern also bumps a count badge elsewhere in the list (see below) — that coupling is intentional: the action's effect should be visible immediately in the nav, not just wherever the click landed.
4. **Grouped nav items** — section label (uppercase, small, muted) then items. Each item: icon, label, optional count badge, optional reveal-on-hover "+" button.

## Count badge pop-in

When a count changes, replay a small scale-in instead of just changing the number in place — makes state changes register instead of silently updating:

```css
@keyframes pop-in { 0% { transform: scale(0.4); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
```
React: give the badge `key={badge}` so React remounts it (and thus replays the CSS animation) whenever the count changes — a plain re-render with the same key won't retrigger a CSS animation.
Vanilla: force a reflow before re-adding the class, or the browser coalesces the class removal+addition into one paint and the animation never plays:
```js
countEl.textContent = badge;
countEl.classList.remove("pop");
void countEl.offsetWidth;      // forces layout, "resets" the animation
countEl.classList.add("pop");
```

## Reveal-on-hover "+" button

The `+` icon button on an item (e.g. to add a child under "Suppliers") stays at `opacity: 0` until the row is hovered (`.nav-item:hover .plusbtn { opacity: 1 }`), and stays visible if that item is currently active — don't make users hover a row they've already selected just to see its actions.

## Gotchas

1. **`mouseenter`/`mouseleave` don't bubble** — if you're delegating from the list container instead of binding each item, you must add the listener with the capture flag (`{ capture: true }` / the trailing `true` argument) or it never fires.
2. **Reset the pill on `mouseleave` from the *container*, not each item** — resetting per-item causes the pill to flicker back to the active item every time the pointer crosses a gap between two items on its way to a third.
3. **Re-measure on resize/content changes.** The pill's `top`/`height` are pixel values captured at one moment; if the sidebar or its items can resize (responsive width, font load, dynamic labels), call the same measure function on `window.resize` too, not just on hover/active changes.
4. **Icons are inline SVG paths, not an icon font/library** — keeps the component dependency-free. Reuse the exact `viewBox="0 0 24 24"` / `stroke-width="1.8"` pairing across icons so they stay visually consistent at the small 13px render size.
