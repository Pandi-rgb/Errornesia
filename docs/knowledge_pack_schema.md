# Spesifikasi Universal Schema — Knowledge Pack ErrorNesia

Setiap knowledge pack di dalam folder `knowledge-base/<nama-pack>/` wajib mengikuti standar yang sama agar **ErrorNesia Core** dapat memuat dan mencocokkan error dari bahasa atau framework apa pun tanpa perubahan kode inti.

## 1. Struktur Folder

```text
knowledge-base/
└── <nama-pack>/
    ├── metadata.json
    └── errors.json
```

Aturan penamaan folder `<nama-pack>`:
- Gunakan huruf kecil dan `kebab-case` (contoh: `javascript`, `typescript`, `php`, `cpp`, `laravel`, `python`, `react`).
- Satu folder mewakili satu bahasa, framework, library, linter, atau compiler.

## 2. Schema `metadata.json`

File ini mendefinisikan identitas dan cakupan knowledge pack.

| Field | Tipe | Wajib | Deskripsi |
| --- | --- | --- | --- |
| `id` | `string` | Ya | Identifier unik pack (sama dengan nama folder). |
| `name` | `string` | Ya | Nama tampilan pack (mis. `"TypeScript"` atau `"Laravel"`). |
| `category` | `enum` | Ya | Salah satu: `"language"`, `"framework"`, `"library"`, `"linter"`, `"compiler"`. |
| `locale` | `string` | Ya | Kode bahasa penjelasan (default MVP: `"id"`). |
| `version` | `string` | Ya | Versi semver pack (mis. `"0.1.0"`). |
| `description` | `string` | Ya | Ringkasan singkat cakupan error dalam pack ini. |
| `appliesToLanguages` | `string[]` | Ya | Daftar `languageId` VS Code yang relevan (mis. `["php"]`). |
| `sourceHints` | `string[]` | Tidak | Nama `diagnostic.source` umum untuk membantu prioritas pencocokan. |
| `maintainers` | `string[]` | Ya | Username GitHub pengelola pack. |
| `references` | `string[]` | Tidak | Tautan dokumentasi resmi utama. |

### Contoh `metadata.json` (Framework: Laravel)

```json
{
  "id": "laravel",
  "name": "Laravel",
  "category": "framework",
  "locale": "id",
  "version": "0.1.0",
  "description": "Penjelasan diagnostic umum pada framework Laravel berbasis PHP.",
  "appliesToLanguages": ["php"],
  "sourceHints": ["phpstan", "larastan", "intelephense"],
  "maintainers": ["username-kontributor"],
  "references": ["https://laravel.com/docs"]
}
```

## 3. Schema `errors.json`

File ini berisi array objek diagnostic di bawah properti `errors` (atau langsung array; spesifikasi resmi menggunakan objek root dengan `packId` dan `errors` agar mudah diverifikasi).

| Field | Tipe | Wajib | Deskripsi |
| --- | --- | --- | --- |
| `id` | `string` | Ya | ID unik global: `<pack>.<source>.<code-or-slug>`. |
| `pack` | `string` | Ya | Harus sama dengan `metadata.json.id`. |
| `category` | `enum` | Ya | `"language"`, `"framework"`, `"library"`, `"linter"`, atau `"compiler"`. |
| `source` | `string` | Ya | Sumber diagnostic di VS Code (mis. `"ts"`, `"eslint"`, `"phpstan"`, `"clangd"`). Gunakan `"*"` jika lintas sumber. |
| `code` | `string \| number \| null` | Ya | Kode error jika tersedia (mis. `2322`, `"no-undef"`, atau `null` jika tidak ada). |
| `match` | `object` | Ya | Aturan pencocokan pesan (`type`, `pattern`, `caseSensitive`). |
| `title` | `string` | Ya | Judul ringkas dalam Bahasa Indonesia. |
| `simpleExplanation` | `string` | Ya | Penjelasan sederhana yang mudah dipahami pemula. |
| `technicalExplanation` | `string` | Ya | Penjelasan teknis akurat sesuai spesifikasi. |
| `possibleCauses` | `string[]` | Ya | Daftar kemungkinan penyebab (minimal 1 item). |
| `solutions` | `string[]` | Ya | Langkah solusi praktis yang bisa dicoba (minimal 1 item). |
| `examples` | `object[]` | Tidak | Contoh kode `before` dan `after` beserta penjelasan singkat. |
| `references` | `string[]` | Tidak | Daftar URL dokumentasi resmi terkait error ini. |
| `severityHint` | `enum` | Tidak | `"error"`, `"warning"`, `"information"`, atau `"hint"`. |
| `tags` | `string[]` | Tidak | Kata kunci pencarian/pengelompokan (mis. `["types", "assignment"]`). |

### Struktur Objek `match`

| Field | Tipe | Wajib | Deskripsi |
| --- | --- | --- | --- |
| `type` | `enum` | Ya | `"exact"`, `"substring"`, `"regex"`, atau `"code-only"`. |
| `pattern` | `string` | Kondisional | Wajib jika `type` bukan `"code-only"`. |
| `caseSensitive` | `boolean` | Tidak | Default `false`. |

### Struktur Objek `examples[]`

| Field | Tipe | Wajib | Deskripsi |
| --- | --- | --- | --- |
| `language` | `string` | Ya | Identifier bahasa untuk *syntax highlighting* (mis. `"ts"`, `"php"`, `"cpp"`). |
| `description` | `string` | Tidak | Keterangan singkat konteks contoh. |
| `before` | `string` | Ya | Cuplikan kode yang memicu error. |
| `after` | `string` | Ya | Cuplikan kode setelah diperbaiki. |

## 4. Contoh Lengkap `errors.json` (TypeScript)

```json
{
  "packId": "typescript",
  "locale": "id",
  "errors": [
    {
      "id": "typescript.ts.2322",
      "pack": "typescript",
      "category": "language",
      "source": "ts",
      "code": 2322,
      "match": {
        "type": "regex",
        "pattern": "Type '(.+)' is not assignable to type '(.+)'",
        "caseSensitive": false
      },
      "title": "Tipe data tidak cocok saat pengisian nilai",
      "simpleExplanation": "Kamu mencoba memasukkan nilai dengan tipe data yang berbeda dari tipe yang diharapkan oleh variabel, parameter, atau return fungsi.",
      "technicalExplanation": "Pemeriksa tipe TypeScript gagal memvalidasi assignability karena tipe sumber tidak memenuhi kontrak struktural dari tipe target.",
      "possibleCauses": [
        "Variabel bertipe `number` diberi nilai `string` (atau sebaliknya).",
        "Properti wajib pada `interface` atau `type` belum disertakan atau salah tipe.",
        "Fungsi mengembalikan `undefined` padahal tipe kembaliannya bukan union dengan `undefined`."
      ],
      "solutions": [
        "Periksa tipe yang diharapkan dan sesuaikan nilai yang diberikan.",
        "Lakukan konversi tipe secara eksplisit jika memang disengaja (misalnya `Number(value)`).",
        "Perbarui definisi tipe atau gunakan union type bila lebih dari satu tipe memang valid."
      ],
      "examples": [
        {
          "language": "ts",
          "description": "Memberikan string ke variabel bertipe number",
          "before": "const umur: number = \"20\";",
          "after": "const umur: number = 20;"
        }
      ],
      "references": [
        "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"
      ],
      "severityHint": "error",
      "tags": ["types", "assignment"]
    }
  ]
}
```

## 5. Aturan Validasi Otomatis

Sebelum Pull Request dapat digabungkan, validator akan menolak file jika ditemukan:
- JSON tidak valid atau encoding bukan UTF-8.
- Ada field wajib yang hilang atau salah tipe data.
- `id` tidak unik secara global di seluruh folder `knowledge-base/`.
- `errors[].pack` tidak sama dengan `metadata.json.id`.
- `match.pattern` bertipe `regex` gagal dikompilasi oleh JavaScript `RegExp`.
- Duplikasi aturan identik (`source` + `code` + `match.pattern`) di dalam pack yang sama.
