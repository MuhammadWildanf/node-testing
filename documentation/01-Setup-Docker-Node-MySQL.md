# 📘 SETUP DOCKER NODE.JS + MYSQL (Development)

## 📌 Tujuan
Panduan lengkap setup Docker untuk development dengan Node.js + MySQL dari nol.

**Target:** Bisa run aplikasi Node.js + MySQL di Docker dengan `docker-compose up --build`

---

## 🎯 Yang Akan Dipelajari
- ✅ Apa itu Docker & konsep dasarnya
- ✅ Instalasi Docker Desktop
- ✅ Membuat Dockerfile
- ✅ Membuat docker-compose.yml
- ✅ Menjalankan multi-container
- ✅ Troubleshooting umum

---

## 🧠 APA ITU DOCKER?

### Masalah Tanpa Docker
```
👨 Developer A: "Jalan di laptop saya!"
👩 Developer B: "Error di laptop saya 😭"
👨‍💼 Sysadmin: "Error juga di server 😭😭"

Masalah:
❌ Node.js v18 vs v20
❌ MySQL version berbeda
❌ Library missing
❌ Environment tidak konsisten
❌ "Works on my machine" syndrome
```

### Solusi Dengan Docker
```
Semua: "Jalan di Docker container!"

Kenapa berjalan:
✅ Container memiliki environment yang sama
✅ Tidak peduli OS yang dipakai (Windows/Mac/Linux)
✅ Semua developer gunakan config yang sama
✅ Server pakai config yang sama juga
```

### Analogi Sederhana
```
Tanpa Docker = Tidak pakai container saat pindahan
  → Kaca pecah, barang berantakan, rusak

Dengan Docker = Pakai container tertutup saat pindahan
  → Barang aman, rapi, tidak rusak
  → Container bisa dipindah ke mana saja
  → Hasilnya sama di mana pun dibuka
```

---

## 🔧 INSTALASI DOCKER

### Untuk Windows

#### Step 1: Download Docker Desktop
```
👉 https://www.docker.com/products/docker-desktop/
```

#### Step 2: Install Docker Desktop
1. Jalankan installer `.exe`
2. Pilih: ✅ `Install required Windows components for WSL 2`
3. Finish & Restart PC

#### Step 3: Aktifkan WSL2 (Windows Subsystem Linux)
Buka PowerShell sebagai Administrator:
```powershell
wsl --install
```

Tunggu selesai, lalu **restart PC**.

#### Step 4: Verifikasi Instalasi
```powershell
docker --version
docker compose version
```

Harusnya output:
```
Docker version 29.1.5, build 0e6fee6
Docker Compose version v2.x.x
```

---

### Untuk Mac & Linux

**Mac:**
```bash
# Download dari https://docs.docker.com/desktop/install/mac-install/
# Atau pakai Homebrew
brew install docker
```

**Linux (Ubuntu):**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
newgrp docker
```

---

## 📂 STRUKTUR PROJECT

```
node-docker/
├── Dockerfile                    # Resep membuat image Node.js
├── docker-compose.yml            # Config semua service
├── .env                          # Environment variables (sensitive data)
├── .env.example                  # Contoh .env
├── .gitignore                    # Exclude file dari git
├── package.json                  # Node.js dependencies
├── package-lock.json             # Dependency lock
├── index.js                      # Entry point aplikasi
├── nginx/                        # (Optional) Nginx config
│   └── default.conf
└── documentation/                # Dokumentasi
    ├── 01-Setup-Docker-Node-MySQL.md
    ├── 02-Docker-Production.md
    └── 03-Docker-VPS-Deploy.md
```

---

## 📄 MEMBUAT DOCKERFILE

### File: `Dockerfile`

```dockerfile
# Step 1: Gunakan base image Node.js v20 minimal size
FROM node:20-alpine

# Step 2: Set working directory di dalam container
WORKDIR /app

# Step 3: Copy package.json (untuk caching layer)
COPY package.json .

# Step 4: Install dependencies
RUN npm install

# Step 5: Copy seluruh project
COPY . .

# Step 6: Expose port (informasi saja, tidak mapping)
EXPOSE 3000

# Step 7: Default command saat container start
CMD ["npm", "run", "dev"]
```

### Penjelasan Per Baris

```dockerfile
FROM node:20-alpine
```
- Download image Node.js versi 20
- `alpine` = Linux minimal (hanya ~150MB, bukan ~800MB)

```dockerfile
WORKDIR /app
```
- Set folder kerja di container menjadi `/app`
- Semua perintah berikutnya berjalan di folder ini

```dockerfile
COPY package.json .
```
- Copy `package.json` dari host ke container
- Ini dilakukan sebelum `COPY . .` untuk cache layer

```dockerfile
RUN npm install
```
- Install dependencies
- Hasil di-cache, hanya rebuild kalau `package.json` berubah

```dockerfile
COPY . .
```
- Copy seluruh project ke container
- Ini di-cache terakhir karena paling sering berubah

```dockerfile
EXPOSE 3000
```
- Dokumen bahwa container listen di port 3000
- Bukan mapping port (hanya informasi)
- Mapping dilakukan di docker-compose.yml

```dockerfile
CMD ["npm", "run", "dev"]
```
- Default command saat container start
- Bisa di-override dengan `docker run ... command`

---

## 📄 MEMBUAT DOCKER-COMPOSE.YML

### File: `docker-compose.yml`

```yaml
version: '3.8'                    # Version Docker Compose

services:

  # ========== SERVICE 1: NODE.JS APP ==========
  app:
    build: .                      # Build dari Dockerfile di folder ini
    container_name: node-app      # Nama container
    restart: always               # Auto restart jika crash
    ports:
      - "3000:3000"               # host_port : container_port
    volumes:
      - .:/app                    # Hot reload (bind mount)
      - /app/node_modules         # Exception (use container's node_modules)
    environment:
      - NODE_ENV=development
    env_file:
      - .env                      # Load dari file .env
    depends_on:
      - mysql                     # Tunggu mysql siap dulu

  # ========== SERVICE 2: MYSQL DATABASE ==========
  mysql:
    image: mysql:8.0              # Official MySQL image
    container_name: mysql-db      # Nama container
    restart: always
    ports:
      - "3306:3306"               # MySQL default port
    environment:
      MYSQL_ROOT_PASSWORD: rootpass          # Root password
      MYSQL_USER: appuser                    # Create user
      MYSQL_PASSWORD: secret                 # User password
      MYSQL_DATABASE: test_db                # Create database
    volumes:
      - mysql_data:/var/lib/mysql   # Volume untuk persist data
    healthcheck:                   # Health check
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

# ========== VOLUMES ==========
volumes:
  mysql_data:                      # Named volume untuk MySQL
    driver: local

# ========== NETWORKS ==========
networks:
  default:
    driver: bridge                 # Network untuk antar-container
```

### Penjelasan Penting

#### A. Port Mapping
```yaml
ports:
  - "3000:3000"
  
Artinya:
HOST_PORT : CONTAINER_PORT
3000        3000

Akses localhost:3000 di host → forward ke port 3000 di container
```

#### B. Volumes (Ada 2 Jenis)

**1. Bind Mount** (folder host ↔ container)
```yaml
volumes:
  - .:/app              # Current folder host → /app di container
```
Keuntungan: Hot reload saat edit file

```yaml
  - /app/node_modules   # Exception: gunakan node_modules dari container
```
Kenapa exception? Karena `node_modules` berisi binary untuk Linux, jika di-mount dari Windows maka tidak kompatibel.

**2. Named Volume** (persist data)
```yaml
volumes:
  - mysql_data:/var/lib/mysql   # Named volume → folder dalam container

# Definisikan di bawah:
volumes:
  mysql_data:
    driver: local
```
Keuntungan: Data tetap ada meskipun container didelete

#### C. Environment Variables
```yaml
environment:
  MYSQL_ROOT_PASSWORD: rootpass
  MYSQL_USER: appuser
  MYSQL_PASSWORD: secret
```

Atau lebih aman pakai file `.env`:
```yaml
env_file:
  - .env
```

#### D. depends_on
```yaml
depends_on:
  - mysql              # Node.js tunggu MySQL siap dulu
```



---

## 📄 MEMBUAT FILE .env

### File: `.env`

```env
# Database Configuration
DB_HOST=mysql              # Nama container MySQL (DNS internal docker)
DB_USER=appuser            # Sesuai MYSQL_USER di docker-compose
DB_PASSWORD=secret         # Sesuai MYSQL_PASSWORD di docker-compose
DB_NAME=test_db            # Sesuai MYSQL_DATABASE
DB_PORT=3306

# Application
NODE_ENV=development
PORT=3000
```

### File: `.env.example` (untuk git)

```env
# Database Configuration
DB_HOST=mysql
DB_USER=appuser
DB_PASSWORD=your_password_here
DB_NAME=test_db
DB_PORT=3306

# Application
NODE_ENV=development
PORT=3000
```

### File: `.gitignore`

```
node_modules/
.env
.env.local
.env.production
.DS_Store
dist/
*.log
```

---

## 📄 MEMBUAT INDEX.JS

### File: `index.js` (dengan MySQL connection)

```javascript
const http = require("http");
const mysql = require("mysql2");

const PORT = process.env.PORT || 3000;

// ========== MySQL Connection dengan Retry ==========
let connection;

function connectWithRetry() {
    connection = mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 3306
    });

    connection.connect(err => {
        if (err) {
            console.log("❌ MySQL not ready, retrying in 3s...");
            setTimeout(connectWithRetry, 3000);
        } else {
            console.log("✅ MySQL connected");
        }
    });

    connection.on('error', err => {
        console.log("❌ MySQL error:", err.code);
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            connectWithRetry();
        }
    });
}

connectWithRetry();

// ========== HTTP Server ==========
const server = http.createServer((req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/plain; charset=utf-8"
    });
    
    res.end("✅ Node.js + MySQL via Docker Compose 🐳🔥\nDatabase: " + process.env.DB_NAME);
});

server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
```

---

## 🚀 MENJALANKAN DOCKER

### Step 1: Verifikasi Docker Running
```powershell
docker ps
```

Jika error: **Docker Desktop tidak running!** Buka aplikasi Docker Desktop.

### Step 2: Build & Run
```powershell
cd e:\web\2026\node-docker

# Build image + run containers
docker-compose up --build
```

Output harusnya:
```
[+] Building 12.3s (12/12) FINISHED
 => [internal] load build context
 => => transferring context
...
[+] Running 2/2
 ✔ mysql-db 1.0s
 ✔ node-app 0.5s
✅ MySQL connected
🚀 Server running on port 3000
```

### Step 3: Akses Aplikasi
```
http://localhost:3000
```

Output:
```
✅ Node.js + MySQL via Docker Compose 🐳🔥
Database: test_db
```

### Step 4: View Logs
```powershell
# Logs dari semua service
docker-compose logs -f

# Logs dari service tertentu
docker-compose logs -f app
docker-compose logs -f mysql
```

### Step 5: Stop Services
```powershell
# Stop tapi jangan hapus container
docker-compose stop

# Stop & remove container (keep volumes)
docker-compose down

# Stop & remove semuanya (termasuk volumes)
docker-compose down -v
```

---

## 🔑 Command Penting Docker Compose

```powershell
# === Basic ===
docker-compose up              # Start services (foreground)
docker-compose up -d           # Start services (background)
docker-compose up --build      # Rebuild image + start
docker-compose down            # Stop & remove containers
docker-compose stop            # Stop containers (keep running)
docker-compose start           # Start stopped containers

# === View Status ===
docker-compose ps             # List services
docker-compose logs -f        # View logs (follow)
docker-compose logs app       # View specific service logs

# === Execute Command ===
docker-compose exec app bash                    # Bash di app container
docker-compose exec mysql mysql -u root -p     # MySQL CLI
docker-compose exec app npm install new-package # Install package

# === Rebuild & Clean ===
docker-compose build          # Rebuild image
docker-compose down -v        # Remove containers & volumes
docker-compose pull           # Update images
```

---

## 🛠️ TROUBLESHOOTING

### ❌ Error: "Docker daemon is not running"

```
failed to connect to the docker API at npipe://...
The system cannot find the file specified
```

**Solusi:**
1. Buka Docker Desktop aplikasi
2. Tunggu sampai fully started (icon di taskbar)
3. Coba lagi: `docker ps`

---

### ❌ Error: "Port 3000 already in use"

```
Error response from daemon: Bind for 0.0.0.0:3000 failed: port is already allocated
```

**Solusi 1: Ganti port**
```yaml
# docker-compose.yml
ports:
  - "8000:3000"  # Ganti menjadi 8000
```

**Solusi 2: Kill process yang pakai port**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

### ❌ Error: "Cannot connect to MySQL"

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Penyebab:** Menggunakan `localhost` atau `127.0.0.1` padahal MySQL di container berbeda

**Solusi:** Gunakan nama container
```javascript
// ❌ SALAH
const connection = mysql.createConnection({
  host: 'localhost',
});

// ✅ BENAR
const connection = mysql.createConnection({
  host: 'mysql',  // Nama container di docker-compose.yml
});
```

---

### ❌ Error: "Service 'app' depends on undefined service 'mysql'"

```
service "app" depends on undefined service "mysql": invalid compose project
```

**Penyebab:** Service mysql tidak didefinisikan atau dihapus

**Solusi:** Pastikan service mysql ada di docker-compose.yml

---

### ❌ Data MySQL Hilang Setelah docker-compose down -v

**Penyebab:** Volume dihapus oleh flag `-v`

**Solusi:** Jangan pakai `-v` jika ingin keep data
```powershell
# ❌ Ini akan hapus volumes
docker-compose down -v

# ✅ Ini keep volumes
docker-compose down
```

---

### ❌ Hot reload tidak berjalan

**Penyebab:** Folder tidak di-mount atau nodemon tidak installed

**Solusi:**
```yaml
# docker-compose.yml
volumes:
  - .:/app               # ✅ Pastikan ada
```

```json
// package.json
"scripts": {
  "dev": "nodemon index.js"   // ✅ Gunakan nodemon
}
```

```bash
# atau install di container
docker-compose exec app npm install -D nodemon
```

---

## ✅ VERIFIKASI SETUP

Pastikan semua berhasil:

```bash
# ✅ Docker running
docker ps

# ✅ Containers berjalan
docker-compose ps

# Output harusnya:
# NAME        STATUS
# node-app    Up
# mysql-db    Up
```

```bash
# ✅ Akses aplikasi
curl http://localhost:3000
# Output: ✅ Node.js + MySQL via Docker Compose 🐳🔥
```

```bash
# ✅ Koneksi database
docker-compose exec app npm list mysql2
# Output: mysql2@3.16.2
```

---

## 🎓 Next Steps

Setelah setup development selesai:
1. 📖 Baca: [02-Docker-Production.md](02-Docker-Production.md) - Setup production dengan Nginx
2. 📖 Baca: [03-Docker-VPS-Deploy.md](03-Docker-VPS-Deploy.md) - Deploy ke VPS

---

## 📚 Resources

- 📖 [Docker Official Docs](https://docs.docker.com/)
- 📖 [Docker Compose Docs](https://docs.docker.com/compose/)
- 🎥 [Docker for Beginners](https://www.youtube.com/results?search_query=docker+tutorial)

---

**Happy Dockering! 🐳**
