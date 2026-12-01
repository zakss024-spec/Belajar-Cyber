# Belajar Cyber

Platform belajar keamanan siber berbahasa Indonesia dengan fokus materi, latihan aman, dan diskusi komunitas.

## Fitur

- Jalur belajar dengan materi dasar yang bisa dibaca langsung
- Progress jalur belajar disimpan lokal di browser
- Cyber Labs dengan data fiktif:
  - Login dan kontrol akses
  - Pemeriksaan logika toko demo
  - Analisis log sintetis
  - Pilihan secure code review
- Checklist keamanan defensif
- CTF decoding Base64
- Global chat realtime berbasis Supabase (perlu setup backend)
- Tampilan responsif; animasi Matrix/glitch dibatasi dan menghormati reduced motion

## Deploy static site

Vercel terhubung ke branch `main`. Website static tanpa build command; root repository adalah output directory. Push ke `main` akan memicu deployment otomatis.

## Mengaktifkan Global Chat

Chat memerlukan proyek Supabase sendiri. Saat ini file konfigurasi berisi placeholder; chat sengaja tidak aktif sampai backend disiapkan.

1. Buat proyek Supabase di organisasi yang kamu pilih.
2. Di Supabase Auth, aktifkan **Anonymous Sign-ins**. Konfigurasikan CAPTCHA/rate limits sesuai kebutuhan.
3. Buka SQL Editor dan jalankan `supabase/global_chat.sql`.
4. Buka `supabase-config.js`, isi:
   - `BC_SUPABASE_URL` dengan Project URL
   - `BC_SUPABASE_PUBLISHABLE_KEY` dengan publishable key (atau legacy anon key)
5. Jangan pernah memasukkan `service_role` atau secret key ke file browser.
6. Commit/push konfigurasi public tersebut ke GitHub. URL dan publishable key memang dapat terlihat di browser; akses data dilindungi RLS.

Chat menggunakan sesi anonim Supabase Auth, menampilkan pesan global, membatasi panjang dan frekuensi pesan di database, menolak tautan, dan menyediakan tombol laporan. Laporan tersimpan di database, tetapi panel admin/moderasi belum dibuat. Karena itu, sebelum dibuka luas, perlu moderator dan aturan komunitas yang jelas.

## Safety

Semua lab cyber berjalan sebagai simulasi lokal dan memakai data fiktif. Tidak ada scanner, eksploit ke situs publik, pengumpulan kredensial nyata, atau eksekusi kode pengguna. Gunakan teknik keamanan hanya pada sistem milik sendiri atau yang memiliki izin eksplisit.

