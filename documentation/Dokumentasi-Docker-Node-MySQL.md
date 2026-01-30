
# 📘 Dokumentasi Docker Node.js + MySQL (Lengkap & Step-by-Step)

## 📌 Tujuan Dokumentasi
Dokumentasi ini menjelaskan **apa itu Docker**, **fungsi-fungsinya**, serta **cara instalasi dan menjalankan project Node.js + MySQL menggunakan Docker Compose** dari nol.

Dokumentasi ini cocok untuk:
- Pemula Docker
- Backend Developer
- CI/CD & Deployment preparation

---

## 🧠 Apa Itu Docker?
Docker adalah platform untuk menjalankan aplikasi di dalam **container**.

### 🔹 Fungsi Docker
- Menyatukan aplikasi + dependency
- Menghindari error “jalan di laptop saya tapi tidak di server”
- Mudah deploy ke VPS / Cloud
- Konsisten di semua environment

### 🔹 Komponen Penting Docker
| Komponen | Fungsi |
|--------|-------|
| Dockerfile | Resep membuat image |
| Image | Template aplikasi |
| Container | Aplikasi yang berjalan |
| Docker Compose | Menjalankan banyak container |
| Volume | Penyimpanan data |
| Network | Komunikasi antar container |

---

## 🧩 Arsitektur Project

```
Browser
   ↓
Node.js (Container)
   ↓
MySQL (Container)
```

Semua service berjalan dalam **1 network Docker**.

---

## ⚙️ Step 1 – Instalasi Docker (Windows)

### 1️⃣ Install Docker Desktop
Download:
https://www.docker.com/products/docker-desktop/

### 2️⃣ Aktifkan WSL2
Buka PowerShell (Run as Admin):
```bash
wsl --install
```

Restart PC.

### 3️⃣ Cek Docker
```bash
docker --version
docker compose version
```

---

## 📂 Struktur Project

```
node-docker/
│── Dockerfile
│── docker-compose.yml
│── .env
│── .env.example
│── package.json
│── index.js
```

---

## 📄 Step 2 – File Konfigurasi

### 🔹 Dockerfile
```Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package.json .
RUN npm install

COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev"]
```

Fungsi:
- Menentukan image Node
- Install dependency
- Menjalankan aplikasi

---

### 🔹 docker-compose.yml
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
    depends_on:
      - mysql

  mysql:
    image: mysql:8.0
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: testdb
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Fungsi:
- Menjalankan Node & MySQL bersamaan
- Menghubungkan service otomatis

---

### 🔹 File .env
```env
DB_HOST=mysql
DB_USER=root
DB_PASSWORD=root
DB_NAME=testdb
DB_PORT=3306
```

---

## ▶️ Step 3 – Menjalankan Aplikasi

### 1️⃣ Build & Run
```bash
docker-compose up --build
```

### 2️⃣ Jalankan di Background
```bash
docker-compose up -d
```

### 3️⃣ Stop Container
```bash
docker-compose down
```

---

## 🧪 Step 4 – Cek Status

### Cek container
```bash
docker ps
```

### Cek log
```bash
docker-compose logs -f
```

---

## 🌐 Step 5 – Akses Aplikasi
Buka browser:
```
http://localhost:3000
```

Output:
```
Node + MySQL via Docker Compose 🐳🔥
```

---

## 🛠️ Command Penting Docker

| Command | Fungsi |
|-------|------|
| docker ps | Lihat container aktif |
| docker images | Lihat image |
| docker-compose up | Jalankan service |
| docker-compose down | Stop semua |
| docker logs | Lihat log |
| docker exec | Masuk ke container |

---

## 📦 Manfaat Docker di Project Ini
- Setup cepat
- Tidak perlu install MySQL lokal
- Konsisten untuk tim & server
- Siap CI/CD & deployment

---

## 🎯 Kesimpulan
Project ini sudah:
- Dockerized
- Siap dikembangkan
- Siap deploy ke VPS / Cloud

Level:
> **Intermediate – Production Ready Backend Setup**

---

🔥 Happy Coding & Dockerizing!
