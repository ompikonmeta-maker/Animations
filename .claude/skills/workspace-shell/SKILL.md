---
name: workspace-shell
description: Build a desktop-tool/dashboard app shell — a fixed-height stage capped at FHD (1920px) that shrinks to fit smaller screens, a floating frosted-glass sidebar with a solid fallback, floating opaque work-area cards, a uniform two-tier corner-radius system (16px cards / 11px controls), an aurora/mesh gradient background visible through the glass, and independent auto-hiding scroll per region. Use this skill whenever the user asks for a workspace layout, app shell, glassmorphism/frosted-glass panel, floating sidebar or floating cards, a mesh/aurora background, or an "auto-hide scrollbar" — even if they only describe one piece of it (e.g. just "make the sidebar frosted glass") rather than the whole shell. Also use to reuse or port this exact shell from one tool/session into another.
---

# Workspace Shell

A layout system for a full-screen internal tool: everything floats over an ambient background instead of the usual edge-to-edge panels-with-borders dashboard look.

**The five rules that define it:**
1. Stage width maxes out at FHD (1920px), shrinks to fit anything smaller; height always tracks the viewport (`100vh`), never the content.
2. The sidebar (and every top-level panel) floats — margin/gutter on every side, never flush against the window edge.
3. One radius scale, applied everywhere: **cards `16px`**, **controls `11px`**. Fully circular elements (a round badge, a circular icon button) are exempt — they're circles by intent, not part of this two-tier scale.
4. The sidebar is frosted glass; work-area cards are floating but opaque. Every scrollable region scrolls independently, with a scrollbar that's invisible until you touch it.
5. An aurora/mesh gradient sits behind everything, in both light and dark, saturated enough that the frost is actually visible instead of reading as a flat tint.

A full reference build is at `reference/demo.html` next to this file — open it directly, or lift blocks out of it. It includes a HUD (top-right) for testing the light/dark and frost/fallback states without touching OS settings.

## 1. Responsive-but-capped stage

The instinct is to pick fixed vs. fluid. This shell is both: fixed up to a ceiling, fluid below it.

```css
html, body { margin: 0; height: 100%; overflow: hidden; } /* no page-level scroll at all */

#viewport {           /* the ONLY place horizontal scroll can ever happen */
  width: 100%;
  height: 100vh;
  overflow-x: auto;
  overflow-y: hidden;
}

#stage {
  width: 100%;
  max-width: 1920px;   /* caps at FHD */
  min-width: 0;        /* ← the part people forget; without this flex children refuse to shrink below content size */
  height: 100%;
  margin: 0 auto;       /* centers when the real viewport is wider than 1920 */
  display: flex;
  gap: 20px;
  padding: 20px;
}
```

Inside `#stage`, give the sidebar a fixed `width` and `flex: none`, and the main content area `flex: 1; min-width: 0`. That combination is what makes the whole thing shrink gracefully: the sidebar holds its width until there's truly no room, the main area absorbs the squeeze first. `#viewport`'s horizontal scroll is a safety net for extreme narrow cases, not the primary responsive mechanism — don't reach for a fixed `1920px` with `min-width: 1920px` and rely on scrolling; that makes the shell fixed-only, which is the opposite of what "max FHD, shrink below it" means.

## 2. Radius tokens

```css
:root {
  --r-card: 16px;
  --r-control: 11px;
}
```

Apply `--r-card` to every top-level floating panel (sidebar, work-area cards). Apply `--r-control` to everything interactive inside them: buttons, inputs, chips, nav-item hover states, badges that aren't fully round. Don't scale the radius down for smaller elements "to look proportional" — the whole point of a two-tier system is that it stays recognizable at any size; a tiny 18px icon button still gets `11px`, not `6px`.

## 3. Frosted glass, with a real fallback

```css
.sidebar {
  border-radius: var(--r-card);
  background: var(--sidebar-glass);              /* e.g. rgba(251,249,244,0.62) */
  backdrop-filter: blur(22px) saturate(1.5);
  -webkit-backdrop-filter: blur(22px) saturate(1.5);
}

/* browsers/contexts without backdrop-filter support: don't leave a translucent
   panel with nothing behind it — swap to a fully solid background */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sidebar { background: var(--sidebar-solid); }  /* e.g. #f7f3e9, fully opaque */
}
```

`saturate(1.5)` alongside the blur matters more than it looks — plain `blur()` on its own tends to wash the aurora colors out to gray; boosting saturation is what keeps the frosted color visible instead of muddy.

Work-area cards use `--card-solid` (fully opaque) — they float via shadow and gap, not via translucency. Only the sidebar (or any panel the user explicitly wants "glass") gets the blur treatment; applying it everywhere flattens the hierarchy between "chrome" and "content."

## 4. Selling "floating" — shadow is not optional

A translucent panel with a weak shadow reads as flat, not floating. Give floating panels a three-layer shadow (tight contact shadow + mid spread + wide soft falloff) plus a 1px inset highlight to fake a glass edge catching light:

```css
--shadow-float: 0 2px 5px rgba(30,27,22,0.10),
                0 14px 28px -10px rgba(30,27,22,0.24),
                0 36px 72px -24px rgba(30,27,22,0.40);
--shadow-glass-edge: inset 0 1px 0 rgba(255,255,255,0.55); /* dark theme: rgba(255,255,255,0.07) */

.sidebar { box-shadow: var(--shadow-float), var(--shadow-glass-edge); }
```

Work-area (opaque) cards can use a lighter single/double-layer shadow — they don't need to sell translucency, just elevation.

## 5. Aurora / mesh background

Three large, heavily blurred radial blobs, slowly drifting, sitting behind the stage content:

```css
.aurora { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
.aurora span { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.55; }
.aurora .b1 { width: 900px; height: 900px; left: -180px; top: -260px; background: var(--aurora-a); animation: drift1 34s ease-in-out infinite; }
.aurora .b2 { width: 760px; height: 760px; right: -160px; top: 120px; background: var(--aurora-b); animation: drift2 40s ease-in-out infinite; }
.aurora .b3 { width: 820px; height: 820px; left: 30%; bottom: -320px; background: var(--aurora-c); animation: drift3 46s ease-in-out infinite; }
@keyframes drift1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(60px,50px) scale(1.08); } }
@keyframes drift2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-70px,40px) scale(0.96); } }
@keyframes drift3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,-60px) scale(1.06); } }

@media (prefers-reduced-motion: reduce) { .aurora span { animation: none !important; } }
```

Pick three hues that are actually distinct from each other (not three shades of the same blue-purple gradient every glassmorphism demo uses) — the point of the aurora is to give the frosted glass something colorful to blur, so flat or same-hue blobs defeat the purpose. Define separate `--aurora-a/b/c` for light and dark mode; dark mode needs the blobs pulled slightly toward glow (higher perceived saturation at lower opacity) or they disappear into the dark base.

## 6. Independent, auto-hiding scroll per region

Every scrollable region (sidebar nav list, each work-area card body, the outer `#viewport`) gets its own scroll — never let one long list force the whole shell to scroll. Native scrollbar, styled to be transparent until touched:

```css
.scroll-region {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;      /* Firefox: invisible thumb */
}
.scroll-region::-webkit-scrollbar { width: 8px; }
.scroll-region::-webkit-scrollbar-thumb { background: transparent; border-radius: 999px; }
.scroll-region:hover, .scroll-region.is-scrolling {
  scrollbar-color: var(--thumb) transparent;
}
.scroll-region:hover::-webkit-scrollbar-thumb,
.scroll-region.is-scrolling::-webkit-scrollbar-thumb { background: var(--thumb); }
```

```js
function autoHideOnScroll(el) {
  let t;
  el.addEventListener("scroll", () => {
    el.classList.add("is-scrolling");
    clearTimeout(t);
    t = setTimeout(() => el.classList.remove("is-scrolling"), 900);
  }, { passive: true });
}
```

This keeps the scrollbar fully native (draggable, accessible, no custom thumb math to get wrong) while satisfying "auto-hide" — it's invisible at rest, appears on hover *or* while actively scrolling, and fades ~900ms after the last scroll event. Apply the same class + JS call to every scroll region; don't build a bespoke solution per panel.

## Light/dark tokens

Follow the standard three-state pattern: bare `:root` = light, `@media (prefers-color-scheme: dark)` guarded by `:not([data-theme="light"])` = OS dark, `:root[data-theme="dark"]` = explicit toggle. Every token used above (`--sidebar-glass`, `--sidebar-solid`, `--card-solid`, `--shadow-float`, `--shadow-glass-edge`, `--aurora-a/b/c`, `--thumb`) needs a value in all three places — a color defined only inside one block is the classic "looks fine in my theme, unreadable in the other" bug, especially easy to hit with the glass-edge highlight (light needs a *white* inset, dark needs a much dimmer one, not the same value).

## Gotchas

1. **`min-width: 0` on both `#stage` and any `flex: 1` child.** Flexbox's default `min-width: auto` means a child won't shrink past its content's intrinsic width — without overriding it, the "shrinks below FHD" behavior silently stops working the moment content is wide enough.
2. **Don't blur the whole page, only the sidebar's own background.** `backdrop-filter` samples whatever is *behind* the element in the same stacking context — if the aurora blobs aren't actually positioned behind the sidebar (e.g. wrong z-index or the blobs are `position: fixed` outside the stage), the blur has nothing colorful to work with and looks like plain frosted white/black.
3. **Saturate, don't just blur.** Skipping `saturate()` in the `backdrop-filter` is the single most common reason a frosted panel looks gray/dead instead of alive.
4. **Test the `@supports not (backdrop-filter)` fallback for real**, not just by reading the CSS — some sandboxed/embedded contexts (older embedded webviews, some PDF-export renderers) silently ignore `backdrop-filter` without failing the `@supports` check the way you'd expect. The HUD toggle in `reference/demo.html` forces the fallback class so you can eyeball both states.
5. **Auto-hide scroll needs the region to have a bounded height**, not just `overflow-y: auto`. If the container's height is driven by its content instead of constrained by its flex/grid parent (missing `min-height: 0` on a flex column ancestor), the scrollbar never appears at all and everything just grows past the panel.
