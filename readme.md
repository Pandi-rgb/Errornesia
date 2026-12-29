# ErrorNesia

Pahami pesan error **JavaScript**, **TypeScript**, dan **React** langsung di Visual Studio Code dalam **Bahasa Indonesia** — cepat, ringkas, dan bisa dipakai secara offline.

# Latar Belakang dan Tujuan — ErrorNesia

ErrorNesia adalah ekstensi Visual Studio Code (VS Code) open-source yang dirancang untuk menerjemahkan dan menjelaskan pesan error pemrograman ke dalam Bahasa Indonesia langsung di dalam editor. Saat ini, ErrorNesia sudah dapat diinstal di Visual Studio Code dengan cakupan awal pada ekosistem **React**.

## Latar Belakang

Saat menulis kode atau mempelajari bahasa pemrograman maupun framework baru, menemui error adalah hal yang wajar. Namun, dalam praktiknya, pesan error yang ditampilkan secara bawaan hampir seluruhnya menggunakan Bahasa Inggris dengan istilah teknis.

Hal ini sering kali memperlambat proses belajar dan pengerjaan proyek, karena developer harus menerjemahkan pesan error terlebih dahulu sebelum dapat memahami sumber masalahnya. Berangkat dari pengalaman tersebut, ErrorNesia dibuat agar proses memahami error dan melakukan _debugging_ bisa berjalan lebih cepat, langsung tanpa perlu bolak-balik meninggalkan editor.

Pemilihan **React** sebagai cakupan awal disesuaikan dengan teknologi yang paling sering digunakan pada tahap pengembangan saat ini, sambil terus membuka peluang perluasan ke ekosistem lain.

## Masalah yang Ingin Diselesaikan

ErrorNesia hadir untuk menjawab beberapa kendala utama saat menghadapi pesan error:

- **Kendala bahasa** — Pesan error berbahasa Inggris memperlambat pemahaman, terutama saat sedang fokus belajar atau mengejar penyelesaian fitur.
- **Pesan error terlalu teknis dan kaku** — Penjelasan bawaan dari compiler, runtime, atau editor sering sulit dicerna secara cepat tanpa konteks tambahan.
- **Minimnya contoh solusi** — Pesan error umumnya hanya menyebut apa yang salah, tanpa menyertakan contoh perbaikan yang praktis.
- **Bingung memulai _debugging_** — Developer pemula sering kali tidak tahu langkah pertama yang harus diperiksa saat sebuah error muncul.

## Tujuan

1. **Mempermudah pemahaman error di dalam editor** — Menyajikan terjemahan dan penjelasan pesan error dalam Bahasa Indonesia yang lebih jelas dan mudah dipahami.
2. **Membantu proses _debugging_ lebih terarah** — Memberikan konteks penyebab error dan arahan perbaikan sehingga waktu belajar tidak habis hanya untuk menerjemahkan pesan error.
3. **Target jangka pendek** — Memperluas cakupan ErrorNesia ke bahasa pemrograman dan framework lain di luar React (seperti PHP dan teknologi populer lainnya) melalui kontribusi bersama.

## Target Pengguna

ErrorNesia ditujukan untuk **seluruh developer Indonesia**—baik pemula yang sedang belajar dasar pemrograman, mahasiswa, maupun developer berpengalaman yang sedang mengeksplorasi bahasa atau framework baru.

## Keterlibatan Komunitas

ErrorNesia dikembangkan secara terbuka dan sangat menyambut kontribusi dari developer dari berbagai latar belakang teknologi. Bentuk kontribusi yang dapat dilakukan meliputi:

- Melakukan uji coba ekstensi di VS Code.
- Melaporkan _bug_ atau kendala penggunaan.
- Mengusulkan ide fitur atau perbaikan.
- Melaporkan pesan error yang belum dapat diterjemahkan.
- Ikut serta mengembangkan dan mengedit kode proyek.

Informasi lebih lanjut dan repositori proyek dapat diakses di: [github.com/Pandi-rgb/Errornesia](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FPandi-rgb%2FErrornesia)

## Fitur Utama

- **Penjelasan Ramah Pemula + Teknis**: Setiap error dilengkapi penjelasan sederhana, penjelasan teknis, kemungkinan penyebab, solusi, contoh kode _sebelum/sesudah_, dan tautan referensi resmi.
- **Hover Cepat di Editor**: Arahkan kursor ke garis error untuk melihat ringkasan dan solusi cepat tanpa membuka panel.
- **Panel Penjelasan Lengkap**: Buka detail lengkap di panel samping langsung dari posisi kursor.
- **100% Lokal & Offline**: Tidak mengirim kode atau pesan error kamu ke server eksternal.
- **Usulkan Error Baru**: Jika error belum terdaftar, tombol **Usulkan Penjelasan di GitHub** otomatis menyiapkan detail diagnostic untuk dikirim sebagai Issue.

## Cakupan Saat Ini (v0.1.3)

Saat ini tersedia **3I aturan error** yang paling sering ditemui:

| Ekosistem      | Cakupan           | Jumlah Aturan | Sumber Diagnostic |
| -------------- | ----------------- | ------------- | ----------------- |
| **JavaScript** | JS / JSX          | 10 aturan     | `eslint`, `ts`    |
| **TypeScript** | TS / TSX          | 11 aturan     | `ts`              |
| **React**      | JSX / TSX / Hooks | 10 aturan     | `eslint`, `ts`    |

## Cara Menggunakan

1. Buka file `.js`, `.jsx`, `.ts`, atau `.tsx` yang menampilkan error atau peringatan (garis merah/kuning).
2. **Mode Hover**: Arahkan kursor ke garis error untuk melihat penjelasan singkat.
3. **Mode Panel**: Letakkan kursor pada baris error, tekan `Ctrl+Shift+P` (`Cmd+Shift+P` di macOS), lalu pilih:
   ```text
   ErrorNesia: Jelaskan Error di Baris Ini
   ```
