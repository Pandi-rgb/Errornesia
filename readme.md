# ErrorNesia

> **ErrorNesia** is a community-driven programming error explanation platform that helps developers understand code diagnostics in Bahasa Indonesia.

ErrorNesia adalah ekstensi **Visual Studio Code** yang memisahkan **ErrorNesia Core** (dikembangkan dan dikelola langsung oleh maintainer) dari **Knowledge Packs** (kumpulan penjelasan error berstandar JSON yang dapat diperluas oleh komunitas).

## Fokus Saat Ini (MVP)

Pada tahap saat ini, **ErrorNesia Core** difokuskan untuk mendukung ekosistem:

- **JavaScript** (JS / JSX)
- **TypeScript** (TS / TSX)
- **React** (React & JSX/TSX diagnostics)

Format knowledge pack tetap dibuat terstandar agar setelah fondasi Core stabil, dukungan untuk bahasa atau framework lain (seperti PHP, Laravel, Python, atau C++) dapat ditambahkan di tahap berikutnya melalui knowledge pack—tanpa perlu membuat core baru.

## Tata Kelola Pengembangan

- **ErrorNesia Core** — Dikelola secara terpusat oleh maintainer. Kontributor **tidak membuat core baru** dan tidak diminta mengubah arsitektur inti.
- **Knowledge Packs** — Kontributor komunitas melanjutkan dan memperkaya daftar error, penjelasan, serta contoh perbaikan di atas core dan schema yang sudah tersedia.

## Struktur Repositori

```text
errornesia/
├── src/                           # ErrorNesia Core (dikelola maintainer)
│   ├── extension.ts               # Entry point ekstensi VS Code
│   ├── core/
│   │   ├── diagnosticListener.ts  # Membaca VS Code Diagnostics API
│   │   ├── matcher.ts             # Engine pencocokan berbasis aturan lokal
│   │   ├── packLoader.ts          # Memuat & mengindeks knowledge packs
│   │   └── types.ts               # Tipe TypeScript untuk schema universal
│   └── ui/
│       ├── explanationPanel.ts    # Webview / side panel penjelasan
│       └── hoverProvider.ts       # Hover penjelasan ringkas di editor
├── knowledge-base/                # Fokus kontribusi komunitas
│   ├── javascript/
│   │   ├── metadata.json
│   │   └── errors.json
│   ├── typescript/
│   │   ├── metadata.json
│   │   └── errors.json
│   └── react/
│       ├── metadata.json
│       └── errors.json
├── schemas/
│   ├── metadata.schema.json       # JSON Schema validator metadata pack
│   └── errors.schema.json         # JSON Schema validator daftar error
├── scripts/
│   └── validate-packs.ts          # Validator CLI untuk CI & kontributor
├── .github/
│   └── workflows/
│       └── validate-knowledge.yml # Otomatisasi pemeriksaan PR
├── docs/
│   ├── prd.md
│   ├── implementasi.md
│   └── knowledge-pack-schema.md
├── CONTRIBUTING.md
├── package.json
└── README.md
```

## Indeks Dokumentasi

| File | Tujuan |
| --- | --- |
| `prd.md` | Kebutuhan produk, visi, batasan tata kelola Core, ruang lingkup MVP JS/TS/React, dan metrik keberhasilan. |
| `implementasi.md` | Rencana teknis arsitektur Core JS/TS/React, matching engine, validator, dan roadmap fase. |
| `ai-coding.md` | Panduan wajib dan batasan arsitektur untuk AI coding assistant. |
| `knowledge-pack-schema.md` | Spesifikasi schema `metadata.json` dan `errors.json` beserta contoh. |
| `CONTRIBUTING.md` | Panduan kontribusi komunitas untuk melanjutkan dan memperkaya knowledge pack. |

## Prasyarat Pengembangan

- Node.js 20 LTS atau lebih baru
- npm atau pnpm
- Visual Studio Code terbaru
- TypeScript 5.x

## Menjalankan Secara Lokal

```bash
npm install
npm run validate:packs
npm run build
```

Tekan `F5` di VS Code untuk menjalankan Extension Development Host.


## Lisensi

Proyek ini dirilis di bawah **Lisensi MIT**. Lihat file `LICENSE` untuk teks resmi lengkapnya.