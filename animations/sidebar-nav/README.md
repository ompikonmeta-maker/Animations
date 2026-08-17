# Sidebar Nav

Workspace navigation panel: workspace switcher row, quick search with a `/` key hint, an accent "New task" action with a pop-in badge, and grouped nav items with a hover-pill highlight that slides smoothly between items (measured via `getBoundingClientRect`, not hardcoded positions).

Designed to sit inside the floating frosted-glass sidebar from [`workspace-shell`](../workspace-shell/) — see that skill for the panel chrome (radius, blur, shadow). This one is just the nav content/interaction.

## Files

- `sidebar-nav.tsx` — original source (React + Tailwind)
- A vanilla JS port lives inside [`../workspace-shell/demo.html`](../workspace-shell/demo.html) (search for `nav-pill` / `movePill`)

## Saved as skill

- Project skill: `.claude/skills/sidebar-nav/`
- Personal skill: `sidebar-nav`
