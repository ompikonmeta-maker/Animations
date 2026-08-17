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

_(belum ada — animasi pertama akan ditambahkan di sini)_
