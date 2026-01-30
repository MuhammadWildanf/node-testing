
# 🚀 DEPLOY DOCKER KE VPS (UBUNTU) — STEP BY STEP

Dokumentasi ini melanjutkan dari:
✅ Node.js + MySQL + Nginx via Docker Compose  
Target: **Aplikasi online di VPS (Production)**

---

## 🎯 TARGET AKHIR
```
Internet
  ↓
Domain / IP VPS
  ↓
Nginx (Docker)
  ↓
Node.js App (Docker)
  ↓
MySQL (Docker Volume)
```

---

## STEP 1 — SIAPKAN VPS

### Rekomendasi VPS
- OS: **Ubuntu 20.04 / 22.04**
- RAM: minimal **1 GB**
- Provider: DigitalOcean / AWS EC2 / Vultr / IDCloudHost

### Login VPS
```bash
ssh root@IP_VPS
```

Update server:
```bash
apt update && apt upgrade -y
```

---

## STEP 2 — INSTALL DOCKER

```bash
curl -fsSL https://get.docker.com | sh
```

Aktifkan docker:
```bash
systemctl start docker
systemctl enable docker
```

Cek:
```bash
docker --version
```

---

## STEP 3 — INSTALL DOCKER COMPOSE

```bash
apt install docker-compose-plugin -y
```

Cek:
```bash
docker compose version
```

---

## STEP 4 — CLONE PROJECT DARI GITHUB

```bash
cd /var/www
git clone https://github.com/USERNAME/node-docker.git
cd node-docker
```

---

## STEP 5 — SET ENV PRODUCTION

Buat file `.env`:
```env
DB_HOST=mysql
DB_USER=appuser
DB_PASSWORD=secret
DB_NAME=test_db
NODE_ENV=production
```

---

## STEP 6 — FIREWALL (WAJIB)

```bash
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw enable
```

---

## STEP 7 — JALANKAN DOCKER COMPOSE

```bash
docker compose up -d --build
```

Cek container:
```bash
docker ps
```

---

## STEP 8 — AKSES APLIKASI

Buka browser:
```
http://IP_VPS
```

🎉 **Aplikasi LIVE**

---

## STEP 9 — AUTO START (RESTART POLICY)

Tambahkan di docker-compose.yml:
```yaml
restart: always
```

---

## STEP 10 — MAINTENANCE COMMAND

```bash
docker compose logs -f
docker compose restart
docker compose down
docker stats
```

---

## 🧠 BEST PRACTICE VPS
- Jangan expose port MySQL
- Pakai `.env`
- Gunakan volume untuk database
- Jangan run container sebagai root

---

## 🔥 NEXT LEVEL
- HTTPS (Let’s Encrypt)
- CI/CD auto deploy
- Docker Swarm / Kubernetes
- Monitoring (Grafana)

---

## ✅ KESIMPULAN
Sekarang kamu sudah:
- Deploy Docker ke VPS
- Production-ready
- Siap scaling
- Siap kerja backend / devops junior

🔥 **Great job!**
