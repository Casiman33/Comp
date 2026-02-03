# Company Profile (Node.js + Express + SQLite)

Situs company profile sederhana dengan **Admin Dashboard** untuk CRUD konten.

Fitur utama:
- Frontend statis (EJS) dengan CSS murni
- Admin login sederhana (username/password)
- Manajemen Services & Team
- Contact form tersimpan di DB

Jalankan:
1. npm install
2. npm run dev (butuh nodemon) atau npm start
3. Buka http://localhost:3000

Default admin: `admin` / `admin123` (diinisialisasi otomatis; silakan ganti setelah login)

---

## Deploy ke Render (cepat)
1. Push project ini ke GitHub (repo publik atau privat). Contoh:
   - git init
   - git add .
   - git commit -m "Initial commit"
   - git branch -M main
   - git remote add origin <YOUR_GITHUB_REPO_URL>
   - git push -u origin main

2. Di Render (https://dashboard.render.com): klik **New → Web Service** → connect ke GitHub → pilih repo dan branch `main`.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: `Node` (auto-deteksi)

3. Atur secret (Environment Var) di Render: `SESSION_SECRET` = (isi dengan string acak yang kuat).

4. Alternatif: Render dapat membaca `render.yaml` di repo untuk konfigurasi infra otomatis.

Catatan keamanan: ganti `SESSION_SECRET` default dan jangan commit `.env` yang berisi secret. Gunakan `.env.example` untuk referensi.
