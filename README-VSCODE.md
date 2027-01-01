# Panduan Membuka & Mengedit PESULING di VS Code

Project ini menyediakan **2 cara** untuk dibuka dan diedit di Visual Studio Code:

## 1. Versi HTML Mandiri (Tanpa Instalasi Node.js)
File: `pesuling.html` (atau `public/pesuling-standalone.html`)

Semua **6 gambar karakter & latar sekolah 3D pastel asli** sudah ditanam langsung (Base64) di dalam file HTML sehingga tampilannya tetap sesuai dan bisa dibuka offline tanpa file gambar tambahan.

1. Buka folder project ini di **VS Code** (`File` → `Open Folder...`).
2. Pasang ekstensi **Live Server** (Ritwick Dey) di VS Code jika belum ada.
3. Klik kanan file `pesuling.html` → pilih **Open with Live Server**.
4. Kamu juga bisa langsung mengklik dua kali file `pesuling.html` di File Explorer / Finder untuk membukanya di browser.

> Catatan: Versi HTML mandiri menggunakan `localStorage` browser untuk menyimpan progres lokal, profil, catatan, dan pengaturan sementara saat diuji di laptop. Untuk fitur server nyata (hashing password `scrypt`, upload video MP4 ke disk, RBAC server, dan Audit Log) serta tampilan 100% identik tanpa batas, gunakan versi Full-Stack di bawah ini (tersedia melalui unduhan `pesuling-vscode.zip`).

## 2. Versi Full-Stack Utuh (React + Vite + Express — Tampilan 100% Asli)
Unduh dan ekstrak `pesuling-vscode.zip`, lalu buka folder hasil ekstraknya di VS Code. Database sementara, folder upload, dan file `.env` tidak disertakan demi keamanan (buat `.env` dari `.env.example` bila diperlukan).
Pastikan **Node.js 20+** sudah terpasang, lalu jalankan di Terminal VS Code:

```bash
npm install
npm run dev
```

Setelah server aktif, buka browser di alamat:
`http://localhost:3000`

Untuk build produksi:

```bash
npm run build
npm start
```
