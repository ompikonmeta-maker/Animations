# Animations

Koleksi kode animasi untuk web tool, dikumpulkan satu per satu.

## Alur kerja

1. Kode animasi ditempel/didiskusikan di chat.
2. Begitu disetujui ("oke simpan"), animasi tersebut:
   - kode mentahnya disimpan di `animations/<nama-animasi>/`
   - dibungkus jadi **skill** (via `skill-creator`) supaya bisa dipakai ulang otomatis:
     - project skill → `.claude/skills/<nama-animasi>/` (khusus repo ini)
     - personal skill → tersedia di semua project/session ke depannya

## Struktur folder

```
animations/
  <nama-animasi>/
    README.md        # deskripsi singkat + cara pakai
    index.html        # atau .css / .js sesuai kebutuhan animasi
.claude/
  skills/
    <nama-animasi>/    # skill yang dibuat dari animasi tsb
```

## Daftar animasi

| Animasi | Deskripsi | Kode | Skill |
|---|---|---|---|
| Running Report | Loader grid piksel 3×3 (varian Drive/Dots/Orbit) untuk proses berjalan lama, dengan label shimmer + timer elapsed | [`animations/running-report/`](animations/running-report/) | [`.claude/skills/running-report-loader/`](.claude/skills/running-report-loader/) |
| Workspace Shell | Shell tool desktop: stage max FHD yang menyusut ke layar kecil, panel mengambang, radius seragam (16px kartu/11px kontrol), sidebar frosted glass + fallback solid, BG aurora/mesh, scroll independen auto-hide | [`animations/workspace-shell/`](animations/workspace-shell/) | [`.claude/skills/workspace-shell/`](.claude/skills/workspace-shell/) |
| Sidebar Nav | Panel navigasi sidebar: workspace switcher, quick search, tombol aksen "New task" + badge pop-in, item nav dengan highlight hover yang meluncur (sliding pill) | [`animations/sidebar-nav/`](animations/sidebar-nav/) | [`.claude/skills/sidebar-nav/`](.claude/skills/sidebar-nav/) |
| Reorder Queue | Drag-to-reorder list dengan handle: baris yang dipegang naik ke scale 1.03 + shadow, baris lain meluncur ke slot baru (FLIP, 220ms ease-out); ada juga versi keyboard + aria-live | [`animations/reorder-queue/`](animations/reorder-queue/) | [`.claude/skills/reorder-queue/`](.claude/skills/reorder-queue/) |
| Delayed Tooltip | Tooltip hover/focus yang muncul setelah 400ms & hilang instan; posisi absolute + arrow + fix bug hover pada tombol disabled + a11y keyboard | [`animations/delayed-tooltip/`](animations/delayed-tooltip/) | [`.claude/skills/delayed-tooltip/`](.claude/skills/delayed-tooltip/) |
