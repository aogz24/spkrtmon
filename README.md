# FASIH Monitoring — server-side Supabase

## Fitur
- Dashboard publik tanpa login: Monitoring SLS, Monitoring Kecamatan, Petugas.
- Petugas difilter role Petugas/Pencacah, dengan pencarian, filter kecamatan/status, paginasi 10 baris.
- Upload Excel hanya tersedia di `/admin` setelah login dengan email yang tercantum di `ADMIN_EMAILS`.
- Supabase URL dan SERVICE ROLE KEY hanya dibaca server dari environment; tidak dikirim ke browser.

## Instalasi
1. Instal Node.js 20+.
2. Buat project Supabase.
3. Jalankan `supabase_schema.sql` melalui SQL Editor.
4. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (Project Settings > API > service_role; rahasiakan)
   - `ADMIN_EMAILS` (daftar email admin, pisahkan koma)
   - `ADMIN_PASSWORD` (password admin kuat)
5. `npm install`
6. `npm run dev` untuk lokal, atau `npm run build && npm start` untuk produksi.
7. Deploy ke hosting yang mendukung Next.js/server-side environment variables. Set variabel yang sama di dashboard hosting.

## Format Excel progres
username | email | roleName | regionCode | total | OPEN | DRAFT | SUBMITTED BY Pencacah | COMPLETED BY Pengawas | REJECTED BY Pengawas

`regionCode` harus kode SLS langsung. Hanya role Petugas/Pencacah yang diimpor ke tabel progres dashboard.

## Master SLS
Kolom minimal: `kode_wilayah`, `namasls`. Untuk agregasi kecamatan yang benar, sertakan `kecamatan_code` dan `kecamatan_name`.

## Catatan keamanan penting
- `SUPABASE_SERVICE_ROLE_KEY` adalah rahasia server. Jangan pernah menaruhnya pada kode frontend, `NEXT_PUBLIC_*`, Git, atau file yang dibagikan.
- API publik `/api/data` hanya mengembalikan data monitoring untuk tampilan.
- API impor memeriksa session admin di server. Admin email diizinkan melalui `ADMIN_EMAILS`.
- Untuk produksi dengan banyak admin, ubah mekanisme password bersama ini ke Supabase Auth/MFA dan gunakan audit log. Lindungi dashboard publik jika data username/email dianggap sensitif; saat ini email petugas akan ikut ditampilkan pada tabel.


## Master nama petugas
File `data/petugas.json` berisi pemetaan email ke nama lengkap dari workbook `cdf.xlsx` (497 baris sumber). Dashboard mencocokkan email secara lowercase dan menampilkan nama; email tidak ditampilkan di tabel publik. Jika ada petugas baru, perbarui file JSON dengan format `{ "email@domain.com": "Nama Lengkap" }`.


Catatan privasi: pencocokan email dengan nama dilakukan di API server. Endpoint publik hanya mengirim nama petugas, bukan alamat email.
