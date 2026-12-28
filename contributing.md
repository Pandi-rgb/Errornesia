# Panduan Kontribusi — ErrorNesia

Terima kasih telah tertarik berkontribusi ke **ErrorNesia**!

Untuk menjaga stabilitas dan konsistensi arsitektur, **ErrorNesia Core** (`src/`) dikembangkan dan dikelola langsung oleh maintainer. **Kontributor tidak perlu dan tidak diperkenankan membuat core baru.** Kontribusi komunitas difokuskan pada melanjutkan dan memperkaya **Knowledge Packs** di atas Core yang sudah tersedia.

## Fokus Kontribusi Saat Ini

Saat ini, Core mendukung penuh ekosistem:

- `knowledge-base/javascript/` (JS / JSX)
- `knowledge-base/typescript/` (TS / TSX)
- `knowledge-base/react/` (React & Hooks diagnostics)

> Ingin menambahkan dukungan bahasa atau framework lain (seperti PHP, Laravel, Python, atau C++)? Silakan buka *Issue* terlebih dahulu untuk didiskusikan dengan maintainer sebelum membuat folder pack baru.

## Jenis Kontribusi yang Diterima

1. **Menambah entri error baru** pada pack `javascript`, `typescript`, atau `react`.
2. **Memperbaiki penjelasan, solusi, contoh kode, atau referensi** agar lebih akurat dan ramah pemula.
3. **Melaporkan bug** pada Core atau mengusulkan perbaikan kecil melalui *Issue*.

## Cara Berkontribusi Knowledge Pack

### Langkah 1 — Fork & Buat Branch

```bash
git checkout -b pack/ts-common-errors
```

Gunakan awalan branch `pack/<nama-pack>-<ringkasan>`.

### Langkah 2 — Edit `errors.json`

Buka salah satu pack yang tersedia:
- `knowledge-base/javascript/errors.json`
- `knowledge-base/typescript/errors.json`
- `knowledge-base/react/errors.json`

Jangan mengubah file di folder `src/` atau membuat folder core baru.

### Langkah 3 — Ikuti Schema Standar

Baca `knowledge-pack-schema.md` untuk detail lengkap. Pastikan:
- Pesan error, `code`, dan `source` berasal dari diagnostic nyata di VS Code (mis. TypeScript Language Server atau ESLint).
- `id` unik dengan format `<pack>.<source>.<code-or-slug>`.
- `simpleExplanation` menggunakan Bahasa Indonesia yang sederhana dan mudah dipahami.
- `technicalExplanation` akurat secara teknis.
- Contoh kode `before` dan `after` valid secara sintaks.

### Langkah 4 — Jalankan Validator Lokal

```bash
npm run validate:packs
```

### Langkah 5 — Kirim Pull Request

Sertakan informasi berikut pada deskripsi PR:
- Pack yang diperbarui (`javascript`, `typescript`, atau `react`).
- Sumber diagnostic (`ts`, `eslint`, dll.).
- Jumlah entri yang ditambahkan atau diperbaiki.
- Contoh output diagnostic asli jika relevan.

## Proses Review

1. **GitHub Actions** memeriksa validitas JSON Schema, keunikan ID, validitas regex, dan konflik aturan.
2. **Maintainer** memeriksa ketepatan teknis, kejelasan bahasa, dan kesesuaian contoh kode.
3. Setelah disetujui, Pull Request digabungkan ke branch `main`.

## Checklist Sebelum Submit PR

- [ ] Tidak membuat core baru dan tidak mengubah `src/`.
- [ ] Perubahan hanya berada di `knowledge-base/` yang relevan (atau dokumentasi).
- [ ] Mengikuti format di `knowledge-pack-schema.md`.
- [ ] Semua `id` error unik dan sesuai konvensi.
- [ ] `npm run validate:packs` lolos tanpa error.
- [ ] Contoh kode `before` dan `after` sudah diperiksa.
