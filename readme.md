# ErrorNesia

Pahami pesan error **JavaScript**, **TypeScript**, dan **React** langsung di Visual Studio Code dalam **Bahasa Indonesia** — cepat, ringkas, dan bisa dipakai secara offline.

## Fitur Utama

- **Penjelasan Ramah Pemula + Teknis**: Setiap error dilengkapi penjelasan sederhana, penjelasan teknis, kemungkinan penyebab, solusi, contoh kode _sebelum/sesudah_, dan tautan referensi resmi.
- **Hover Cepat di Editor**: Arahkan kursor ke garis error untuk melihat ringkasan dan solusi cepat tanpa membuka panel.
- **Panel Penjelasan Lengkap**: Buka detail lengkap di panel samping langsung dari posisi kursor.
- **100% Lokal & Offline**: Tidak mengirim kode atau pesan error kamu ke server eksternal.
- **Usulkan Error Baru**: Jika error belum terdaftar, tombol **Usulkan Penjelasan di GitHub** otomatis menyiapkan detail diagnostic untuk dikirim sebagai Issue.

## Cakupan Saat Ini (v0.1.1)

Saat ini tersedia **30 aturan error** yang paling sering ditemui:

| Ekosistem      | Cakupan           | Jumlah Aturan | Sumber Diagnostic |
| -------------- | ----------------- | ------------- | ----------------- |
| **JavaScript** | JS / JSX          | 10 aturan     | `eslint`, `ts`    |
| **TypeScript** | TS / TSX          | 10 aturan     | `ts`              |
| **React**      | JSX / TSX / Hooks | 10 aturan     | `eslint`, `ts`    |

## Cara Menggunakan

1. Buka file `.js`, `.jsx`, `.ts`, atau `.tsx` yang menampilkan error atau peringatan (garis merah/kuning).
2. **Mode Hover**: Arahkan kursor ke garis error untuk melihat penjelasan singkat.
3. **Mode Panel**: Letakkan kursor pada baris error, tekan `Ctrl+Shift+P` (`Cmd+Shift+P` di macOS), lalu pilih:
   ```text
   ErrorNesia: Jelaskan Error di Baris Ini
   ```
