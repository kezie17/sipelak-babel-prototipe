# SIPELAK BABEL

Sistem Informasi Pemantauan dan Pelaporan Lahan Kritis Geospasial Kepulauan Bangka Belitung.

## Struktur aplikasi

- `frontend/` — React 19, Vite, Tailwind CSS, Leaflet, Lucide.
- `backend/` — Express REST API dan MySQL2.
- Database sumber: `db_sipelak_babel.sql`.

## Menjalankan aplikasi

Terminal 1:

```bash
cd /Users/azuhrakezieariad/Downloads/sipelak-babel/backend
npm install
cp .env.example .env
npm run dev
```

Terminal 2:

```bash
cd /Users/azuhrakezieariad/Downloads/sipelak-babel/frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
API: `http://localhost:3001/api/health`

## Pemeriksaan database

Struktur utama database sudah sesuai secara konseptual:

- `users` menyimpan akun dan peran `CITIZEN`, `OFFICER`, dan `ADMIN`.
- `land_zones` menyimpan zonasi beserta geometri `POLYGON` dan tingkat status.
- `critical_spots` menyimpan titik `POINT`, kode unik, tingkat kerusakan, serta relasi ke zona.
- `reports` menghubungkan pengguna dengan titik kritis dan menyimpan foto, deskripsi, tanggal, dan status tindak lanjut.

Relasi yang tersedia sudah benar:

- `critical_spots.zone_id` → `land_zones.zone_id`.
- `reports.user_id` → `users.user_id`.
- `reports.spot_id` → `critical_spots.spot_id`.

Namun ada beberapa penyesuaian yang disarankan untuk aplikasi produksi:

1. Tambahkan SRID dan spatial reference yang konsisten, misalnya EPSG:4326 (WGS84), pada kolom `boundary` dan `location`.
2. Tambahkan `SPATIAL INDEX` pada geometri agar pencarian wilayah dan titik lebih efisien.
3. Hindari `ON DELETE CASCADE` pada laporan pengguna. Gunakan `RESTRICT` atau `SET NULL` bila perlu menjaga riwayat pelaporan.
4. User saat ini tidak memiliki email atau password. Untuk autentikasi nyata, tambahkan `email`, `password_hash`, dan akun aktif.
5. Tambahkan alamat koordinat, waktu insiden, jenis kerusakan, kecamatan, dan catatan tindak lanjut pada laporan.
6. Tambahkan tabel lampiran bila satu laporan dapat memiliki lebih dari satu foto.
7. Tambahkan indeks pada `report_status`, `damage_level`, dan `report_date` untuk dashboard serta filter.
8. Tambahkan tabel log aktivitas/status agar jejak verifikasi dan perubahan status dapat diaudit.

## Fitur utama berdasarkan peran

### CITIZEN

- Melihat peta zona, titik kritis, dan kolong bekas tambang.
- Membuat laporan berbasis lokasi dengan deskripsi dan foto.
- Melihat status laporan: dikirim, ditinjau, ditindaklanjuti, atau selesai.
- Menyimpan dan mengelola laporan milik sendiri.

### OFFICER

- Memantau seluruh zona dan titik kritis pada peta.
- Memfilter tingkat kerusakan dan status zona.
- Memverifikasi laporan warga.
- Mengubah status laporan dan mencatat tindak lanjut.
- Menambah atau memperbarui titik kritis dan zona.

### ADMIN

- Mengelola pengguna dan peran.
- Mengelola data master zona dan titik kritis.
- Mengelola seluruh laporan dan status.
- Mengelola pengaturan sistem dan melihat statistik.

## Halaman utama

- Beranda/dashboard dengan statistik ringkas dan peta utama.
- Peta geospasial dengan polygon zona, marker titik kritis, dan filter.
- Pelaporan warga dengan lokasi, jenis kerusakan, deskripsi, dan foto.
- Riwayat laporan warga.
- Verifikasi dan tindak lanjut laporan.
- Pengelolaan zona/titik kritis.
- Pengelolaan pengguna dan pengaturan sistem.
