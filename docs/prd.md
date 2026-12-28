# Product Requirements Document (PRD) — ErrorNesia

| Atribut | Detail |
| --- | --- |
| Nama Produk | ErrorNesia |
| Jenis Produk | Ekstensi Visual Studio Code + Knowledge Base Komunitas |
| Fokus MVP | JavaScript, TypeScript, dan React (JSX/TSX) |
| Kepemilikan Core | Dikelola penuh oleh Maintainer (satu core terpusat) |
| Bahasa Penjelasan MVP | Bahasa Indonesia (`locale: "id"`, skema siap diperluas) |
| Status | Revisi Final — Fokus MVP JS/TS/React |
| Terakhir Diperbarui | 29 Desember 2026 |

## 1. Ringkasan Eksekutif

ErrorNesia adalah ekstensi Visual Studio Code yang membantu developer memahami error pemrograman dalam Bahasa Indonesia langsung di dalam editor. Pada versi awal (MVP), **ErrorNesia Core** dibangun langsung oleh maintainer dengan fokus pada ekosistem **JavaScript, TypeScript, dan React**.

Setelah Core stabil, komunitas dapat langsung melanjutkan dan memperluas cakupan penjelasan error melalui **Knowledge Packs** berstandar JSON—**tanpa membuat core baru** dan tanpa mengubah kode inti ekstensi.

## 2. Latar Belakang & Masalah

1. **Hambatan jargon dan bahasa**: Developer pemula maupun menengah di Indonesia sering kesulitan memahami pesan error dari TypeScript Language Server, ESLint, maupun React dalam Bahasa Inggris.
2. **Kebutuhan fondasi yang terkendali**: Membangun core untuk terlalu banyak bahasa sekaligus sejak awal memperlambat rilis dan memperbesar risiko inkonsistensi arsitektur.
3. **Skalabilitas konten error**: Daftar error di ekosistem JS, TS, dan React terus berkembang. Memisahkan konten ke dalam JSON memungkinkan komunitas membantu memperkaya penjelasan di atas core yang sudah ada.

## 3. Tujuan Produk

- Membangun **satu ErrorNesia Core** yang stabil, cepat, dan terkendali untuk **JavaScript, TypeScript, dan React**.
- Menyediakan format **Knowledge Pack** universal sehingga kontributor cukup menambahkan atau memperbaiki data error di atas core yang tersedia.
- Menghindari fragmentasi: **kontributor tidak membuat core baru** untuk bahasa atau framework lain.
- Menyiapkan struktur data yang bersih agar bila nanti maintainer siap memperluas Core ke bahasa lain (PHP, Laravel, Python, C++, dll.), format knowledge pack tetap dapat digunakan.

## 4. Target Pengguna

| Persona | Kebutuhan Utama | Manfaat ErrorNesia |
| --- | --- | --- |
| **Pelajar / Developer JS, TS, & React** | Memahami error sehari-hari tanpa pusing dengan istilah teknis Bahasa Inggris. | Mendapat penjelasan sederhana, penyebab, solusi, dan contoh kode langsung di VS Code. |
| **Kontributor Komunitas** | Berkontribusi dengan cepat tanpa harus memahami arsitektur VS Code Extension API. | Cukup menambah atau memperbaiki file JSON di `knowledge-base/` sesuai schema yang tersedia. |
| **Maintainer** | Menjaga kendali penuh atas kualitas dan stabilitas Core. | Satu codebase Core yang fokus pada JS/TS/React, mudah dirawat, dan tahan regresi. |

## 5. Keputusan Arsitektur & Tata Kelola

| Komponen | Keputusan | Alasan |
| --- | --- | --- |
| Kepemilikan Core | Maintainer-only (single core) | Menjaga konsistensi arsitektur; mencegah kontributor membuat core terpisah. |
| Cakupan Core MVP | JavaScript, TypeScript, React | Realistis untuk dibangun dan diuji menyeluruh terlebih dahulu. |
| Format Knowledge Base | Universal JSON Schema | Mudah divalidasi otomatis dan siap dipakai bila nanti diperluas. |
| Diagnostic Integration | VS Code Diagnostics API | Membaca diagnostic resmi dari TypeScript LS, ESLint, dan ekstensi React terkait. |
| Engine Pencocokan | Local rule-based matching | Cepat, offline-first, deterministik, tanpa biaya server. |
| Bahasa Penjelasan | Bahasa Indonesia untuk MVP | Fokus kualitas penjelasan awal dengan field `locale` yang siap *i18n*. |
| Ranah Kontribusi | Melanjutkan Knowledge Packs | Kontributor memperkaya data di atas core yang tersedia. |

## 6. Ruang Lingkup Produk

### 6.1 Dalam Ruang Lingkup MVP (Rilis v0.1)

- **ErrorNesia Core (dibangun oleh maintainer)**
  - Membaca diagnostic aktif untuk file `.js`, `.jsx`, `.ts`, `.tsx` melalui `vscode.languages.onDidChangeDiagnostics`.
  - Memuat dan mengindeks knowledge pack lokal dari `knowledge-base/javascript/`, `knowledge-base/typescript/`, dan `knowledge-base/react/`.
  - Mencocokkan diagnostic berdasarkan `source`, `code`, dan `match.pattern` (exact, substring, regex).
  - Menampilkan penjelasan di **Webview Panel** dan/atau **Hover Provider**.
  - Fallback ramah ketika diagnostic belum terdaftar, lengkap dengan tautan untuk mengusulkan penjelasan baru di GitHub.
- **Knowledge Pack MVP**
  - `javascript` — Error JS umum (target 25–30 entri awal).
  - `typescript` — Error TS umum dari `ts` (target 25–30 entri awal).
  - `react` — Error JSX/TSX dan hooks React umum (target 15–20 entri awal).
- **Tooling Validasi & Dokumentasi**
  - JSON Schema resmi (`metadata.schema.json`, `errors.schema.json`).
  - Validator CLI (`npm run validate:packs`) untuk memeriksa format, keunikan ID, dan validitas regex.
  - GitHub Actions untuk validasi otomatis Pull Request knowledge pack.

### 6.2 Di Luar Ruang Lingkup MVP (Tahap Berikutnya)

- Pembukaan dukungan Core ke bahasa lain di luar JS/TS/React (seperti PHP, Laravel, Python, C++).
- Pembuatan core baru atau arsitektur plugin terpisah oleh kontributor eksternal.
- Pemanggilan AI/LLM cloud secara real-time di dalam ekstensi.
- Auto-fix kode otomatis langsung ke file pengguna.
- Portal web khusus kontribusi di luar GitHub.

## 7. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas | Kriteria Penerimaan |
| --- | --- | --- | --- |
| FR-01 | Pembacaan Diagnostic JS/TS/React | Tinggi | Core membaca diagnostic dari file JS, JSX, TS, dan TSX via VS Code Diagnostics API. |
| FR-02 | Pemuatan Knowledge Pack | Tinggi | Core memuat seluruh pack aktif dari `knowledge-base/` sesuai `metadata.json`. |
| FR-03 | Pencocokan Berbasis Aturan | Tinggi | Engine mencocokkan kombinasi `source`, `code`, dan pola pesan dengan urutan prioritas jelas. |
| FR-04 | Tampilan Penjelasan Lengkap | Tinggi | Menampilkan judul, penjelasan sederhana, penjelasan teknis, penyebab, solusi, contoh kode, dan referensi. |
| FR-05 | Fallback Diagnostic Baru | Sedang | Diagnostic yang belum terdaftar tidak menimbulkan error runtime dan menyediakan tautan usulan ke GitHub. |
| FR-06 | Pengaturan Ekstensi | Sedang | Pengguna dapat mengatur mode tampilan (panel/hover) dan mengaktifkan/menonaktifkan pack. |
| FR-07 | Validasi Otomatis PR | Tinggi | Validator menolak JSON tidak valid, ID duplikat, field wajib kosong, dan regex rusak. |

## 8. Kebutuhan Non-Fungsional

- **Performa**: Pencocokan diagnostic pada file aktif selesai `< 50 ms`.
- **Offline-first**: Semua penjelasan bawaan berjalan lokal tanpa koneksi internet.
- **Stabilitas**: Regex atau satu entri bermasalah tidak membuat ekstensi crash.
- **Privasi**: Tidak ada kode pengguna yang dikirim ke server eksternal.

## 9. Batasan Teknis

ErrorNesia Core hanya bisa menjelaskan diagnostic yang tersedia dari language server atau linter di VS Code (seperti TypeScript Language Server dan ESLint). Error yang hanya muncul saat aplikasi dijalankan di browser atau terminal (runtime error) belum otomatis tertangkap oleh VS Code Diagnostics API pada MVP.

## 10. Metrik Keberhasilan (6 Bulan Pertama)

- Rilis v0.1 dengan 3 pack stabil: `javascript`, `typescript`, dan `react`.
- ≥ 70–100 entri diagnostic terverifikasi pada ekosistem JS/TS/React.
- Kontributor aktif mengirim PR untuk memperkaya `knowledge-base/` di atas Core yang sama (0 core duplikat).
- Waktu pencocokan lokal `< 50 ms` dan tingkat crash ekstensi `< 0,5%`.
