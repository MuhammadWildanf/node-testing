
# 🚀 Docker Deployment Lanjutan (STEP 4 – 8)
Dokumentasi ini melanjutkan dari **Node.js + MySQL via Docker Compose** yang sudah berjalan.

---

## STEP 4 — NGINX (Reverse Proxy / Production Ready)

### Fungsi
- Menghadapi trafik internet
- Mengamankan port backend
- Standar deployment production

### Arsitektur
```
Browser → Nginx (80) → Node.js (3000) → MySQL
```

### docker-compose.yml (tambahan nginx)
```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - app
```

### nginx/default.conf
```nginx
server {
  listen 80;
  location / {
    proxy_pass http://app:3000;
  }
}
```

### Jalankan
```bash
docker-compose up -d
```

---

## STEP 5 — ENV & SECURITY

### .env
```env
DB_HOST=mysql
DB_USER=appuser
DB_PASSWORD=secret
DB_NAME=test_db
```

### docker-compose.yml
```yaml
env_file:
  - .env
```

### MySQL user aman
```yaml
MYSQL_USER: appuser
MYSQL_PASSWORD: secret
MYSQL_ROOT_PASSWORD: rootpass
```

---

## STEP 6 — MIGRATION & SEEDER

### Tujuan
- Auto create table
- Isi data awal

### Contoh script
```js
await db.query("CREATE TABLE users (...)");
```

### Jalankan di startup container
```json
"start": "node migrate.js && node index.js"
```

---

## STEP 7 — CI/CD GITHUB ACTIONS

### .github/workflows/deploy.yml
```yaml
name: Deploy Docker
on: [push]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: docker-compose build
```

### Hasil
- Push → Build → Deploy otomatis

---

## STEP 8 — MONITORING & MAINTENANCE

### Command Penting
```bash
docker logs app
docker stats
docker restart app
```

### Auto restart
```yaml
restart: always
```

---

## 🎯 Rangkuman Fungsi Docker
| Fitur | Fungsi |
|-----|------|
| Container | App isolated |
| Compose | Multi service |
| Volume | Data aman |
| Network | Antar service |
| Image | Blueprint |

---

## 🧠 Final Flow
```
GitHub → CI/CD → Docker Image → VPS → Nginx → Node → MySQL
```

🔥 **Sudah production-ready & scalable**
