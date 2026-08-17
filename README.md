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
