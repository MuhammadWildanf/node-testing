# Dokumentasi Project — Ringkasan

File dokumentasi yang aktif dan paling lengkap ada pada folder ini.

Aktif (utama):

- `01-Setup-Docker-Node-MySQL.md` — Panduan lengkap untuk setup development Docker (Dockerfile, docker-compose, .env, run, troubleshooting).
- `02-Docker-Production.md` — Panduan production-ready: Nginx reverse-proxy, security, migration, monitoring, SSL.
- `03-Docker-VPS-Deploy.md` — Step-by-step deploy ke VPS (install Docker, upload project, DNS, SSL, backup).

Catatan:

- File lain yang sebelumnya berisi materi serupa telah diubah menjadi pointer/arsip singkat untuk menghindari kebingungan.
- Baca file `01-Setup-Docker-Node-MySQL.md` untuk memulai development.
- Baca `02-Docker-Production.md` dan `03-Docker-VPS-Deploy.md` sebelum melakukan deploy ke production/VPS.

Langkah cepat untuk menjalankan di VPS:

```bash
# 1. SSH ke VPS
ssh appuser@YOUR_VPS_IP

# 2. Masuk ke folder project
cd /var/www/node-docker

# 3. Buat .env sesuai contoh di dokumentasi
# 4. Build & jalankan
docker compose up -d --build

# 5. Cek status & log
docker compose ps
docker compose logs -f
```

Jika ingin saya gabungkan atau ubah struktur dokumentasi lebih lanjut, beri tahu saya file mana yang ingin digabungkan atau disederhanakan.
