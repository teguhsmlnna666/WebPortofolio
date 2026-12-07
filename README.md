# teguhsmlnna — Portfolio

Situs portofolio dan pengumpulan laporan praktikum Teguh Esa Maulanna
(Informatika, Universitas Andalas).

Live: https://teguhsmln.ifportofolio.com

## Struktur

| Folder | Isi |
|---|---|
| `portfolio-teguh/` | Frontend — React 19, Vite, Tailwind CSS v4, motion, GSAP, Lenis |
| `portfolio-backend/` | Backend — Laravel 12 (API `/api`, Sanctum untuk admin) |
| `deploy/` | Skrip build & panduan deploy (`PANDUAN-DEPLOY.md`) |
| `.github/workflows/` | Deploy otomatis ke Hostinger setiap push ke `main` |

## Menjalankan lokal

```bash
# Backend (API di http://127.0.0.1:8000)
cd portfolio-backend
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan serve

# Frontend (http://localhost:5173)
cd portfolio-teguh
npm install
npm run dev
```

Alamat API frontend diatur lewat `portfolio-teguh/.env.development` dan `.env.production`.

## Deploy

Setiap push ke `main` menjalankan `deploy/ci-build.sh` lalu mengunggah hasilnya lewat FTP.
Pull request ke `main` hanya menjalankan simulasi (dry-run). Detail: `deploy/PANDUAN-DEPLOY.md`.
