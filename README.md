# Website Admin Politeknik Saint Paul Sorong

## Deskripsi Proyek
Website administrasi Politeknik Saint Paul Sorong dibuat untuk memenuhi tugas pengembangan aplikasi berbasis React dan Node.js.

## Teknologi yang Digunakan
- React JS
- Vite
- Node.js
- Express JS
- CSS
- JavaScript

## Fitur Admin
1. Login Admin
2. Melihat data pendaftaran Proposal
3. Melihat data pendaftaran Sidang Akhir
4. Melihat data pendaftaran Sidang Tutup
5. Mengubah status pendaftaran
6. Menghapus data pendaftaran
7. Menambah, mengedit, dan menghapus berita
8. Menambah, mengedit, dan menghapus lowongan karir
9. Mengelola informasi Yudisium
10. Logout Admin

## Akun Login Demo
- Username: admin
- Password: admin123

## Cara Menjalankan Proyek

### 1. Menjalankan Backend
Buka terminal pada folder backend, kemudian jalankan:

```bash
npm install
npm start
```

Backend berjalan pada:
http://localhost:3000

### 2. Menjalankan Frontend
Buka terminal baru pada folder frontend, kemudian jalankan:

```bash
npm install
npm run dev
```

Frontend berjalan pada:
http://localhost:5173

## Catatan
## Database

Aplikasi menggunakan Supabase PostgreSQL sebagai database untuk menyimpan data pendaftaran mahasiswa, berita, lowongan karir, dan informasi yudisium.

## Catatan Keamanan

- Login admin merupakan fitur demonstrasi.
- Autentikasi belum menggunakan sistem keamanan server secara penuh.
- File `.env` berisi konfigurasi rahasia Supabase dan tidak boleh diunggah ke GitHub.