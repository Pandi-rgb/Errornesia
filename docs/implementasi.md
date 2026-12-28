# Rencana Implementasi Teknis — ErrorNesia (MVP JS, TS, & React)

Dokumen ini menjabarkan rencana teknis untuk membangun **ErrorNesia Core** oleh maintainer dengan fokus awal pada ekosistem **JavaScript, TypeScript, dan React**. Arsitektur Core dirancang rapi dan terpusat; kontributor komunitas hanya melanjutkan/memperkaya `knowledge-base/` di atas core ini.

## 1. Gambaran Arsitektur

```text
VS Code Diagnostics API (TypeScript LS, ESLint, React/JSX diagnostics)
        │
        ▼
DiagnosticListener (memantau file JS/JSX/TS/TSX aktif & kursor)
        │
        ▼
PackLoader (indeks lokal dari knowledge-base/javascript, typescript, react)
        │
        ▼
RuleMatcher (prioritas: exact code+source → code+pattern → regex → fallback)
        │
        ▼
UI Layer (Hover Provider & Webview Explanation Panel)
```

Catatan desain: Meskipun MVP hanya memprioritaskan `javascript`, `typescript`, dan `react`, Core tetap membaca aturan secara dinamis dari `knowledge-base/` agar maintainer mudah menambah pack baru di masa depan tanpa merombak engine.

## 2. Stack Teknologi

| Lapisan | Teknologi | Alasan |
| --- | --- | --- |
| Ekstensi & Core | TypeScript 5.x + VS Code Extension API | Standar resmi, type-safe, dukungan API Diagnostics penuh |
| Bundler | `esbuild` | Proses build cepat dan ukuran bundle `.vsix` kecil |
| Format Knowledge Base | JSON (UTF-8) | Mudah dibaca, diedit kontributor, dan divalidasi otomatis |
| Validasi Schema | `ajv` (JSON Schema Draft 2020-12) | Validasi cepat untuk `metadata.json` dan `errors.json` |
| Pengujian | `vitest` | Unit test cepat untuk matcher, loader, dan validator |
| CI/CD | GitHub Actions | Pemeriksaan otomatis PR knowledge pack dan build Core |

## 3. Struktur Modul Core (`src/`)

Seluruh file di dalam `src/` dimiliki dan dikembangkan oleh maintainer:

```text
src/
├── extension.ts                  # Aktivasi ekstensi, registrasi command, listener, & UI
├── core/
│   ├── types.ts                  # Interface universal schema & hasil matching
│   ├── packLoader.ts             # Membaca folder knowledge-base/ & membuat indeks memori
│   ├── matcher.ts                # Local rule-based matching engine + scoring prioritas
│   ├── diagnosticListener.ts     # Integrasi vscode.languages.onDidChangeDiagnostics
│   └── config.ts                 # Pembacaan settings VS Code
├── ui/
│   ├── explanationPanel.ts       # Webview panel dengan HTML aman (CSP & escaping)
│   └── hoverProvider.ts          # Penjelasan singkat saat hover pada baris error
└── utils/
    ├── logger.ts                 # Output channel ErrorNesia
    └── sanitize.ts               # Escaping HTML/Markdown agar aman di Webview
```

## 4. Cakupan Bahasa & Pack Awal

Pada MVP, `activationEvents` dan filter dokumen difokuskan pada:

| Pack Folder | Kategori | `appliesToLanguages` | Contoh Sumber Diagnostic |
| --- | --- | --- | --- |
| `javascript` | `language` | `["javascript", "javascriptreact"]` | `eslint`, `ts` |
| `typescript` | `language` | `["typescript", "typescriptreact"]` | `ts` |
| `react` | `library` | `["javascriptreact", "typescriptreact"]` | `eslint`, `ts` |

Dengan `sourceHints`, rule spesifik React (mis. error hook atau JSX) dapat diberi prioritas lebih tinggi dibanding rule JS/TS umum ketika keduanya cocok pada file `.jsx` atau `.tsx`.

## 5. Desain `RuleMatcher` (Local Rule-Based Engine)

`PackLoader` mengindeks rule saat ekstensi aktif:
1. **Indeks primer**: `Map<string, ErrorRule[]>` dengan kunci `source::code` (contoh: `ts::2322`, `eslint::react-hooks/rules-of-hooks`).
2. **Indeks sekunder**: `Map<string, ErrorRule[]>` dengan kunci `languageId` (`javascript`, `javascriptreact`, `typescript`, `typescriptreact`).

### Urutan Prioritas Skor Kecocokan

| Prioritas | Kondisi | Skor |
| --- | --- | --- |
| 1 | `source` cocok + `code` cocok + `messagePattern` cocok | 100 |
| 2 | `source` cocok + `code` cocok | 85 |
| 3 | `code` cocok + `messagePattern` cocok | 75 |
| 4 | `source` cocok + `messagePattern` (regex) cocok | 65 |
| 5 | `languageId` relevan + `messagePattern` (regex/substring) cocok | 50 |
| 6 | Tidak ada yang cocok | 0 (fallback) |

Catatan implementasi:
- Kompilasi regex dilakukan **sekali** saat `PackLoader` memuat pack (dibungkus `try/catch`).
- Jangan menambah hardcode logika error khusus di `matcher.ts`; semua aturan tetap berada di `knowledge-base/`.

## 6. Pengaturan VS Code (`package.json`)

- `errornesia.enabled` (`boolean`, default: `true`)
- `errornesia.displayMode` (`"panel" | "hover" | "both"`, default: `"both"`)
- `errornesia.enabledPacks` (`string[]`, default: `["javascript", "typescript", "react"]`)
- `errornesia.locale` (`string`, default: `"id"`)
- `errornesia.showTechnicalDetails` (`boolean`, default: `true`)

## 7. Validator CLI & GitHub Actions

### Script `scripts/validate-packs.ts`
1. Memastikan setiap subfolder di `knowledge-base/` memiliki `metadata.json` dan `errors.json`.
2. Memvalidasi kedua file terhadap `schemas/metadata.schema.json` dan `schemas/errors.schema.json`.
3. Memastikan `id` unik secara global dengan pola `<pack>.<source>.<code-or-slug>`.
4. Memvalidasi semua regex `match.pattern` agar tidak error saat dikompilasi.
5. Mendeteksi konflik duplikasi aturan (`source` + `code` + `match.pattern`).

### Workflow `.github/workflows/validate-knowledge.yml`
- Berjalan otomatis pada setiap Pull Request yang menyentuh `knowledge-base/**` atau `schemas/**`.
- Menjalankan `npm ci`, `npm run validate:packs`, dan `npm test`.

## 8. Roadmap Implementasi Bertahap

### Fase 1 — Fondasi Core oleh Maintainer (Minggu 1–2)
- Inisialisasi repositori VS Code Extension (`TypeScript` + `esbuild` + `vitest`).
- Finalisasi `schemas/metadata.schema.json` dan `schemas/errors.schema.json`.
- Bangun `types.ts`, `packLoader.ts`, `matcher.ts`, dan unit test dasar.
- Bangun `scripts/validate-packs.ts`.

### Fase 2 — Integrasi UI & Pack JS/TS/React (Minggu 3–4)
- Hubungkan `diagnosticListener.ts` ke VS Code Diagnostics API untuk file JS, JSX, TS, dan TSX.
- Implementasikan `hoverProvider.ts` dan `explanationPanel.ts` (Webview aman dengan CSP).
- Isi entri awal untuk `javascript`, `typescript`, dan `react`.
- Uji langsung di Extension Development Host.

### Fase 3 — Pembukaan Kontribusi Knowledge Pack (Minggu 5)
- Aktifkan GitHub Actions `validate-knowledge.yml` dan template PR.
- Buka kontribusi komunitas khusus untuk memperkaya pack `javascript`, `typescript`, dan `react` di atas Core yang sudah tersedia.

### Fase 4 — Rilis MVP & Ekspansi Terkendali (Minggu 6+)
- Kemas ekstensi (`vsce package`) dan rilis versi v0.1.
- Setelah Core JS/TS/React stabil, maintainer dapat mempertimbangkan ekspansi bertahap ke bahasa/framework lain (seperti PHP, Laravel, Python, C++) menggunakan schema yang sama—tanpa membiarkan munculnya core terpisah.

## 9. Rencana Pengujian

- **Unit Test (`matcher.test.ts`)**: Uji skor prioritas untuk diagnostic `ts`, `eslint`, dan `react-hooks`.
- **Unit Test (`packLoader.test.ts`)**: Uji pemuatan `javascript`, `typescript`, `react`, dan ketahanan terhadap JSON korup.
- **Integration Test**: Uji fixture file `.js`, `.jsx`, `.ts`, dan `.tsx` di VS Code Extension Development Host.
- **Validator Test**: Uji kasus gagal (ID duplikat, field wajib hilang, regex invalid) dan kasus lolos.
