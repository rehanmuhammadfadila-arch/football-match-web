# Football Match Analyzer — Web Edition

Aplikasi web statis berbahasa Indonesia untuk menampilkan fixtures, statistik pertandingan, dan klasemen melalui API-Football.

## File
- `index.html` — struktur aplikasi
- `styles.css` — tema light responsif
- `app.js` — integrasi API dan tampilan data
- `.nojekyll` — menonaktifkan pemrosesan Jekyll

## Menjalankan lokal
Buka `index.html` di browser. Untuk akses API, masukkan API key pada kolom di aplikasi.

## Deploy ke GitHub Pages
1. Buat/ buka repository GitHub.
2. Unggah seluruh isi folder ini ke root repository (bukan folder bersarang).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Tunggu proses publikasi dan buka URL Pages yang diberikan GitHub.

## API
Aplikasi memakai `https://v3.football.api-sports.io` dan header `x-apisports-key`.
Daftar akun dan ambil API key melalui dashboard resmi API-Football. Ketersediaan endpoint, kompetisi, statistik, dan kuota bergantung pada paket akun.

## Keamanan penting
GitHub Pages adalah hosting statis. API key yang digunakan langsung dari browser dapat terlihat oleh pengguna yang membuka Developer Tools/network. Jangan pernah menaruh key pribadi di `app.js`, `index.html`, repository, atau membagikan key. Untuk situs publik yang dipakai banyak orang, pindahkan panggilan API ke backend/proxy server-side yang menyimpan secret sebagai environment variable. Jangan gunakan aplikasi ini untuk keputusan finansial atau menganggap analisis sebagai kepastian hasil.
