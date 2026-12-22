# Premium Personal Portfolio + Admin Panel

Portofolio pribadi kelas premium dengan dashboard admin lengkap. **Tanpa database SQL** — seluruh konten tersimpan sebagai **JSON** di penyimpanan persisten (Vercel Blob), jadi aman terhadap redeploy Vercel.

Dibuat untuk menarik perhatian HRD, recruiter, dan klien: desain dark-mode elegan, glassmorphism secukupnya, gradasi modern, dan animasi profesional (Framer Motion) yang menghormati `prefers-reduced-motion`.

## Fitur Utama

**Situs publik** (`/`):
- Hero: foto profil, nama, profesi, status ketersediaan kerja, tombol **Download CV / Hubungi Saya / Lihat Portofolio**, typing animation, animated counters, floating elements, gradient background.
- Tentang (`/about`): biodata, deskripsi profesional, riwayat karier singkat, minat, keunggulan, tujuan karier.
- Proyek (`/projects`): galeri dengan **filter kategori**, modal detail, hover zoom, tautan demo & repository.
- Kontak (`/contact`): email, tombol WhatsApp langsung membuka percakapan, form terhubung ke webhook/email service, honeypot anti-bot, rate limiting.
- Dark/Light mode, responsive penuh (desktop → iPhone), SEO lengkap (Open Graph, sitemap, robots, Schema Person), lazy loading, semantic HTML.

**Admin panel** (`/admin`) — kelola seluruh konten tanpa menyentuh kode:
- Dashboard: statistik proyek/pengalaman/sertifikat, kelengkapan profil.
- Profil & Hero: nama, foto, profesi, tagline, biodata, teks sambutan, status pekerjaan.
- Keahlian (4 kategori), Pengalaman (timeline), Pendidikan, Proyek, Sertifikat (upload gambar), Layanan, Testimoni — semua add/edit/delete/urutkan.
- Pengaturan: warna aksen, tema default, logo, favicon, animasi, SEO, media sosial, kontak.
- CV: upload/ganti/hapus PDF, label & nama file unduhan.
- **Draft → Preview → Publish**: perubahan masuk draft dulu, dipratinjau di `/admin/preview`, baru dipublikasikan. Bisa dibatalkan.
- Backup & restore otomatis (maks 20 versi) setiap publish.

## Stack

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 |
| Bahasa | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Animasi | Framer Motion |
| Ikon | Lucide React |
| Penyimpanan | JSON di Vercel Blob (adapter bisa diganti) |
| Upload | Vercel Blob (gambar & PDF) |
| Deployment | Vercel |

Tidak ada PHP, MySQL, atau database SQL lainnya.

---

## 1. Panduan Instalasi (Lokal)

```bash
# 1. Install dependencies
npm install

# 2. Buat file environment
cp .env.example .env.local

# 3. Isi password admin (lihat bagian 3) — minimal untuk dev:
#    ADMIN_PASSWORD=password-anda-min-8-karakter

# 4. Jalankan
npm run dev
```

Buka `http://localhost:3000` (situs) dan `http://localhost:3000/admin` (panel admin).

Tanpa `BLOB_READ_WRITE_TOKEN`, penyimpanan memakai file lokal `.data/` (cocok untuk development; jangan dipakai di Vercel karena filesystem serverless tidak persisten).

## 2. Panduan Konfigurasi Penyimpanan (JSON + Blob)

Seluruh konten situs — profil, skills, pengalaman, proyek, sertifikat, layanan, testimoni, pengaturan, CV — adalah satu dokumen JSON. Ada dua salinan: **draft** (diedit di admin) dan **published** (dibaca situs publik).

Langkah di Vercel:
1. Buka project Anda di Vercel → tab **Storage**.
2. **Create Database → Blob**, pilih region terdekat.
3. Vercel otomatis menyuntikkan `BLOB_READ_WRITE_TOKEN` ke environment variables.
4. Redeploy. Selesai.

Path blob: `portfolio/published.json` (live), `portfolio/draft.json` (draft), `portfolio/backups/*.json` (backup), `portfolio/auth.json` (sesi admin).

**Mengganti layanan penyimpanan**: semua akses data lewat satu interface `StorageAdapter` di `lib/storage/index.ts` (metode: `readPublished`, `readDraft`, `writeDraft`, `publishDraft`, `discardDraft`, `listBackups`, `createBackup`, `restoreBackup`, `deleteBackup`). Untuk berpindah ke layanan lain (Upstash, Turso, REST API JSON, dst.), buat class baru yang mengimplementasikan interface itu dan ubah satu baris di factory `getStorage()`. Tidak ada file lain yang perlu disentuh.

## 3. Panduan Membuat Akun Admin

1. Jalankan:
   ```bash
   npm run setup:admin
   # atau: node scripts/setup-admin.mjs "password-anda"
   ```
2. Script mencetak baris `ADMIN_PASSWORD_HASH=scrypt$...`.
3. Tempel baris itu ke `.env.local` (dev) atau ke Vercel → Settings → Environment Variables (produksi). Redeploy Vercel setelah mengubahnya.

Catatan keamanan:
- Password **tidak pernah** disimpan sebagai teks biasa — hanya hash scrypt (salted, memory-hard; sekelas bcrypt/Argon2).
- `ADMIN_PASSWORD` polos hanya untuk development; produksi sebaiknya pakai `ADMIN_PASSWORD_HASH`.
- Rate limit: 5 percobaan login / 15 menit / IP. Sesi: HTTP-only cookie, token acak 32-byte, CSRF token per sesi, kedaluwarsa otomatis (`SESSION_TTL_HOURS`, default 24 jam).
- Ganti password = jalankan `setup:admin` lagi dan setel hash baru; sesi lama tetap berlaku sampai kedaluwarsa — itu sebabnya admin disarankan logout setelahnya.

## 4. Panduan Deployment Vercel

1. Push folder ini ke repository GitHub (`git init`, `git add .`, `git commit -m "Initial"`, `git remote add origin …`, `git push`).
2. Di Vercel: **Add New → Project → Import** repository tersebut. Framework otomatis terdeteksi sebagai Next.js (ada juga `vercel.json`).
3. Setel Environment Variables:
   - `ADMIN_PASSWORD_HASH` — dari `npm run setup:admin` (wajib).
   - `BLOB_READ_WRITE_TOKEN` — dari tab Storage (wajib agar data persisten).
   - `NEXT_PUBLIC_SITE_URL` — `https://domain-anda` (untuk sitemap).
   - `CONTACT_WEBHOOK_URL` — opsional, webhook form kontak.
4. **Deploy**. Kunjungi `https://project-anda.vercel.app/admin`, login, dan ubah data demo menjadi data Anda.

## 5. Konfigurasi Form Kontak

Form kontak mengirim JSON `{to, fromName, fromEmail, message, submittedAt}` ke `CONTACT_WEBHOOK_URL`:
- **Resend/EmailService via Zapier–n8n**: tempel URL webhook Anda.
- **Discord/Slack**: incoming webhook JSON (pesan masuk muncul di channel tim).
- Kosong? Pesan tercatat di server log (Vercel → Logs) sebagai fallback.

## 6. Data Demo

Instalasi baru diisi otomatis dengan data demo (nama, proyek, pengalaman, dll.) supaya situs dan admin langsung berfungsi. Ganti semuanya lewat Admin Panel → Publish. Untuk memulai kosong: masuk ke tiap pengelola, hapus item, atau restore dari backup yang Anda buat sendiri.

## 7. Struktur Proyek

```
/app
  /(public pages)      page, about, projects, contact
  /admin               dashboard, profile, skills, experience, education,
                        projects, certificates, services, testimonials,
                        settings, cv, backup, preview, login
  /api                 auth, admin/content, admin/data, admin/publish,
                        admin/upload, admin/cv, admin/backup, contact, data
/components            Navbar, Hero, About, Skills, Experience, Education,
                        Projects, Certificates, Services, Testimonials,
                        Contact, Footer, Section, Animated, ThemeToggle
                        + /dashboard (AdminContext, AdminShell, ListManager,
                        ImagePicker, PublishBar, DashboardOverview, PreviewFrame)
/lib                   auth, storage, validation, utils, upload, apiGuard
/config                defaultData (seed demo)
/types                 definisi tipe seluruh konten
/scripts               setup-admin.mjs
```

## 8. Perintah

```bash
npm run dev          # development
npm run build        # build produksi
npm run start        # jalankan hasil build
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run setup:admin  # buat hash password admin
```

## 9. Keamanan — Ringkasan

- Password: hash scrypt via `ADMIN_PASSWORD_HASH`; tidak pernah teks biasa.
- Sesi: cookie HTTP-only + SameSite=Lax, token 32-byte, TTL `SESSION_TTL_HOURS`, sliding expiry.
- CSRF: token acak per sesi; semua API admin non-GET wajib header `X-CSRF-Token` (tanpa itu → 403).
- Validasi: setiap tulis divalidasi (`lib/validation`) — tipe, panjang, format URL, rentang angka; upload dibatasi tipe MIME + ukuran (gambar 4 MB, CV 10 MB).
- Rate limiting: login & form kontak.
- `/admin` dan `/api/admin` dikecualikan dari indeks mesin pencari (robots, header, middleware).

## 10. Lisensi

MIT — bebas dimodifikasi untuk kebutuhan pribadi Anda.
