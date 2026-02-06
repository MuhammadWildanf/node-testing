# 📚 Panduan Lengkap Docker untuk Node.js + MySQL

**Panduan komprehensif dari basic sampai production**

---

## 📖 DAFTAR ISI
1. [Apa itu Docker?](#apa-itu-docker)
2. [Instalasi Docker](#instalasi-docker)
3. [Konsep Dasar Docker](#konsep-dasar-docker)
4. [Setup Project Node.js + MySQL](#setup-project)
5. [Menjalankan Docker](#menjalankan-docker)
6. [Troubleshooting](#troubleshooting)
7. [Deployment ke VPS](#deployment-vps)

---

## <a name="apa-itu-docker"></a>🐳 1. APA ITU DOCKER?

### Definisi
**Docker** adalah platform yang memungkinkan Anda menjalankan aplikasi dalam **container** - sebuah lingkungan terisolasi yang berisi:
- ✅ Aplikasi Anda
- ✅ Runtime (Node.js, Python, dll)
- ✅ Dependencies (library, tools)
- ✅ OS yang diperlukan (minimal)

### Mengapa Perlu Docker?

#### ❌ Tanpa Docker
```
Developer A: "Jalan di laptop saya!"
Developer B: "Error di laptop saya 😭"
Sysadmin: "Error juga di server 😭😭"
```

**Masalah:**
- Versi Node.js berbeda
- Library yang missing
- OS compatibility issues
- Environment tidak konsisten

#### ✅ Dengan Docker
```
Developer A: "Jalan di Docker"
Developer B: "Jalan di Docker"
Sysadmin: "Jalan di Docker production"
```

**Keuntungan:**
- Semua berjalan dalam container yang sama
- Konsisten di mana pun (laptop, server, cloud)
- Mudah scaling
- Isolasi aplikasi

---

## <a name="instalasi-docker"></a>🔧 2. INSTALASI DOCKER

### Untuk Windows

#### Step 1: Download Docker Desktop
👉 [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)

#### Step 2: Aktifkan WSL2 (Windows Subsystem for Linux)
Buka PowerShell sebagai Administrator:
```powershell
wsl --install
```
Tunggu selesai, lalu **restart PC**.

#### Step 3: Install Docker Desktop
1. Jalankan installer yang sudah didownload
2. Pilih: `Install required Windows components for WSL 2`
3. Finish dan restart

#### Step 4: Verifikasi
Buka PowerShell dan cek:
```powershell
docker --version
docker compose version
```

Hasil harusnya:
```
Docker version 29.1.5, build 0e6fee6
Docker Compose version v2.x.x
```

---

### Untuk Linux (Ubuntu)

```bash
# Download Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Tambah user ke docker group
sudo usermod -aG docker $USER
newgrp docker

# Verifikasi
docker --version
```

---

## <a name="konsep-dasar-docker"></a>🎯 3. KONSEP DASAR DOCKER

### Istilah-Istilah Penting

| Istilah | Arti | Analogi |
|---------|------|---------|
| **Image** | Template aplikasi (cetak biru) | Blueprint rumah |
| **Container** | Aplikasi yang berjalan (instance dari image) | Rumah yang sudah dibangun |
| **Dockerfile** | File yang berisi instruksi membuat image | Rencana arsitektur |
| **Volume** | Penyimpanan data yang persisten | Gudang penyimpanan |
| **Network** | Saluran komunikasi antar container | Jalan raya antar rumah |
| **Docker Compose** | Tool untuk menjalankan banyak container sekaligus | Kontraktor yang mengelola banyak proyek |

### Diagram Alur

```
┌─────────────────────────────────────────────────┐
│ Dockerfile (Resep)                              │
│ FROM node:20-alpine                             │
│ COPY package.json .                             │
│ RUN npm install                                 │
│ ...                                             │
└────────────┬────────────────────────────────────┘
             │ docker build
             ↓
┌─────────────────────────────────────────────────┐
│ Image (Template)                                │
│ node-docker:latest                              │
│ Size: ~150MB                                    │
└────────────┬────────────────────────────────────┘
             │ docker run
             ↓
┌─────────────────────────────────────────────────┐
│ Container (Aplikasi Berjalan)                   │
│ ID: a1b2c3d4e5f6                                │
│ Status: Running                                 │
│ Port: 3000                                      │
└─────────────────────────────────────────────────┘
```

---

## <a name="setup-project"></a>⚙️ 4. SETUP PROJECT NODE.JS + MYSQL

### Struktur Folder

```
node-docker/
├── Dockerfile              # Resep image Node.js
├── docker-compose.yml      # Konfigurasi semua service
├── .env                    # Variabel environment (jangan commit!)
├── .env.example            # Contoh .env
├── package.json            # Dependencies Node.js
├── package-lock.json       # Lock file
├── index.js                # Entry point aplikasi
└── nginx/                  # (Optional) Config Nginx
    └── default.conf
```

### File 1: Dockerfile

```dockerfile
# Step 1: Gunakan base image Node.js versi 20 (alpine = minimal)
FROM node:20-alpine

# Step 2: Set working directory di dalam container
WORKDIR /app

# Step 3: Copy package.json ke container
COPY package.json .

# Step 4: Install dependencies
RUN npm install

# Step 5: Copy seluruh project
COPY . .

# Step 6: Expose port (dokter info, tidak mapping langsung)
EXPOSE 3000

# Step 7: Jalankan aplikasi
CMD ["npm", "run", "dev"]
```

**Penjelasan per baris:**
- `FROM node:20-alpine` → Download image Node.js v20 minimal size
- `WORKDIR /app` → Semua perintah berikutnya berjalan di `/app` dalam container
- `COPY package.json .` → Copy `package.json` dari host ke container
- `RUN npm install` → Jalankan `npm install` saat build (bukan saat run)
- `COPY . .` → Copy seluruh project
- `EXPOSE 3000` → Informasi bahwa app listen di port 3000
- `CMD ["npm", "run", "dev"]` → Default command saat container jalan

---

### File 2: docker-compose.yml

```yaml
version: '3.8'

services:
  # Service 1: Node.js Application
  app:
    build: .                          # Build dari Dockerfile di folder ini
    container_name: node-app          # Nama container
    restart: always                   # Restart jika crash
    ports:
      - "3000:3000"                   # Mapping port (host:container)
    volumes:
      - .:/app                        # Hot reload (folder host ke /app container)
      - /app/node_modules             # Jangan mount node_modules dari host
    environment:                      # Atau pakai env_file
      - NODE_ENV=development
    env_file:
      - .env                          # Load dari file .env
    depends_on:
      - mysql                         # Tunggu mysql siap terlebih dahulu

  # Service 2: MySQL Database
  mysql:
    image: mysql:8.0                  # Gunakan official MySQL image
    container_name: mysql-db          # Nama container
    restart: always
    ports:
      - "3306:3306"                   # MySQL default port
    environment:
      MYSQL_ROOT_PASSWORD: rootpass   # Password root
      MYSQL_USER: appuser             # Create user baru
      MYSQL_PASSWORD: secret          # Password user
      MYSQL_DATABASE: test_db         # Create database
    volumes:
      - mysql_data:/var/lib/mysql     # Volume untuk persist data
    healthcheck:                      # Health check (optional)
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  mysql_data:                         # Named volume untuk MySQL
    driver: local

networks:
  default:
    driver: bridge                    # Network untuk komunikasi antar container
```

**Penjelasan penting:**

1. **Ports: "3000:3000"**
   ```
   HOST_PORT : CONTAINER_PORT
   3000        3000
   
   Artinya: Akses localhost:3000 di host akan forward ke port 3000 di container
   ```

2. **Volumes - Ada 2 jenis:**
   ```yaml
   # Type 1: Bind Mount (folder host ke container)
   volumes:
     - .:/app              # Current folder di host → /app di container
   
   # Type 2: Named Volume (persisten data)
   volumes:
     - mysql_data:/var/lib/mysql    # Named volume mysql_data → /var/lib/mysql
   ```

3. **env_file:**
   ```yaml
   env_file:
     - .env               # Load dari .env file
   ```
   Ini lebih aman daripada hardcode password di docker-compose.yml

4. **depends_on:**
   ```yaml
   depends_on:
     - mysql             # Node.js akan tunggu MySQL siap
   ```

---

### File 3: .env (Environment Variables)

```env
# Database Configuration
DB_HOST=mysql              # Nama container MySQL (DNS internal docker)
DB_USER=appuser            # Sesuai MYSQL_USER di docker-compose
DB_PASSWORD=secret         # Sesuai MYSQL_PASSWORD
DB_NAME=test_db            # Sesuai MYSQL_DATABASE

# Application
NODE_ENV=development
PORT=3000
```

 
### File 4: .gitignore

```
node_modules/
.env
.env.local
.DS_Store
dist/
```

---

## <a name="menjalankan-docker"></a>🚀 5. MENJALANKAN DOCKER

### Command Dasar

#### 5.1 Build Image
```bash
# Build image dari Dockerfile
docker build -t node-docker:latest .

# -t = tag (nama:version)
# . = build dari folder saat ini
```

#### 5.2 Run Container
```bash
# Run container tanpa Docker Compose
docker run -d -p 3000:3000 --name my-app node-docker:latest

# -d = detach (background)
# -p 3000:3000 = port mapping
# --name = nama container
```

#### 5.3 Lihat Container Berjalan
```bash
# List semua container yang running
docker ps

# List semua container (include yang stopped)
docker ps -a
```

Output:
```
CONTAINER ID   IMAGE                COMMAND                  CREATED        STATUS       PORTS                    NAMES
a1b2c3d4e5f6   node-docker:latest   "npm run dev"            2 min ago      Up 2 min     0.0.0.0:3000->3000/tcp   my-app
```

#### 5.4 Lihat Logs
```bash
# Real-time logs
docker logs -f my-app

# -f = follow (terus-menerus)
```

Output:
```
> nodemon index.js
[nodemon] 3.1.11
[nodemon] to restart at any time, type `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: js,json
Server running on port 3000
```

#### 5.5 Stop Container
```bash
# Graceful stop
docker stop my-app

# Force stop
docker kill my-app
```

#### 5.6 Remove Container
```bash
docker rm my-app

# Atau harus stop dulu, baru remove
docker stop my-app && docker rm my-app
```

---

### Menggunakan Docker Compose (LEBIH MUDAH!)

#### 5.7 Start Services
```bash
# Start di foreground (lihat logs realtime)
docker-compose up

# Start di background
docker-compose up -d

# Rebuild image baru + start
docker-compose up --build
```

#### 5.8 Stop Services
```bash
# Stop tapi jangan hapus
docker-compose stop

# Stop dan remove containers (keep volumes)
docker-compose down

# Stop dan remove semuanya (include volumes)
docker-compose down -v
```

#### 5.9 View Logs
```bash
# Logs dari semua service
docker-compose logs -f

# Logs dari service tertentu
docker-compose logs -f app
docker-compose logs -f mysql
```

#### 5.10 Execute Command di Container
```bash
# Jalankan perintah di container yang sedang jalan
docker-compose exec app bash

# Atau langsung command
docker-compose exec mysql mysql -u appuser -p test_db
```

---

## Command Cheat Sheet

```bash
# === Build & Images ===
docker build -t myapp:1.0 .          # Build image
docker images                         # List semua images
docker rmi myapp:1.0                 # Delete image

# === Run & Containers ===
docker run -d -p 3000:3000 myapp     # Run container
docker ps                            # List running containers
docker ps -a                         # List all containers
docker logs -f container_id          # View logs
docker exec -it container_id bash    # Interactive bash

# === Stop & Remove ===
docker stop container_id             # Stop gracefully
docker kill container_id             # Force stop
docker rm container_id               # Remove container

# === Docker Compose ===
docker-compose up                    # Start services
docker-compose up -d                 # Start in background
docker-compose up --build            # Rebuild + start
docker-compose down                  # Stop & remove
docker-compose logs -f               # View logs
docker-compose ps                    # List services
```

---

## <a name="troubleshooting"></a>🐛 6. TROUBLESHOOTING

### ❌ Error: "Docker daemon is not running"

```
failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine
```

**Solusi:**
1. Buka Docker Desktop aplikasi
2. Tunggu sampai fully started (lihat icon di taskbar)
3. Coba lagi: `docker ps`

---

### ❌ Error: "Port 3000 already in use"

```
Error response from daemon: Bind for 0.0.0.0:3000 failed: port is already allocated
```

**Solusi:**

**Option 1: Ganti port di docker-compose.yml**
```yaml
ports:
  - "8000:3000"  # Ganti 3000 menjadi 8000 (atau port lain yang tersedia)
```

**Option 2: Kill process yang pakai port 3000**
```powershell
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux
lsof -i :3000
kill -9 <PID>
```

---

### ❌ Error: "Service 'app' depends on undefined service 'mysql'"

```
service "app" depends on undefined service "mysql": invalid compose project
```

**Penyebab:** Service `mysql` tidak didefinisikan di docker-compose.yml

**Solusi:**
- Aktifkan service mysql di docker-compose.yml, atau
- Hapus `depends_on` dari service app

```yaml
app:
  # ...
  depends_on:
    - mysql      # ← Pastikan mysql didefinisikan di bawah!
```

---

### ❌ Error: "Cannot connect to MySQL from Node.js"

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Penyebab:** Menggunakan `localhost` atau `127.0.0.1` padahal MySQL di container berbeda

**Solusi:** Gunakan nama container sebagai hostname
```javascript
// ❌ SALAH
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'appuser',
  password: 'secret'
});

// ✅ BENAR
const connection = mysql.createConnection({
  host: 'mysql',      // Nama container MySQL di docker-compose
  user: 'appuser',
  password: 'secret'
});
```

---

### ❌ Error: "Cannot find module 'nodemon'"

```
Cannot find module 'nodemon'
```

**Penyebab:** `npm install` belum jalan di container

**Solusi:**
```bash
# Rebuild image
docker-compose up --build

# Atau di container
docker-compose exec app npm install
```

---

### ❌ Data MySQL Hilang Setelah docker-compose down

**Penyebab:** Volume tidak di-persist

**Solusi:** Pastikan menggunakan `volumes` di docker-compose.yml
```yaml
mysql:
  # ...
  volumes:
    - mysql_data:/var/lib/mysql   # ← PENTING!
```

Jangan gunakan `docker-compose down -v` yang menghapus volumes!

---

## <a name="deployment-vps"></a>🌐 7. DEPLOYMENT KE VPS (UBUNTU)

### Step 1: Siapkan VPS

```bash
# SSH ke VPS
ssh root@your_vps_ip

# Update system
apt update && apt upgrade -y
```

### Step 2: Install Docker

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh

# Start Docker service
systemctl start docker
systemctl enable docker

# Cek
docker --version
```

### Step 3: Install Docker Compose

```bash
apt install docker-compose-plugin -y

# Cek
docker compose version
```

### Step 4: Upload Project

```bash
# Option 1: Clone dari GitHub
cd /var/www
git clone https://github.com/your-username/node-docker.git
cd node-docker

# Option 2: SCP dari laptop
scp -r ./node-docker root@your_vps_ip:/var/www/
```

### Step 5: Setup .env Production

```bash
# Di VPS
nano /var/www/node-docker/.env
```

Isi dengan:
```env
DB_HOST=mysql
DB_USER=appuser
DB_PASSWORD=your_secure_password_here
DB_NAME=production_db
NODE_ENV=production
```

### Step 6: Start Services

```bash
cd /var/www/node-docker
docker-compose up -d
```

### Step 7: Verify

```bash
# Cek containers
docker-compose ps

# Cek logs
docker-compose logs -f

# Test endpoint
curl http://localhost:3000
```

### Step 8: Setup Domain (dengan Nginx)

Buat file `nginx/default.conf`:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://app:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Update `docker-compose.yml`:
```yaml
nginx:
  image: nginx:alpine
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
  depends_on:
    - app
```

Restart:
```bash
docker-compose up -d
```

---

### Step 9: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Generate certificate
certbot certonly --standalone -d yourdomain.com

# Update Nginx config dengan SSL
# ...dan auto-renewal
```

---

## 📊 Ringkasan

| Aspek | Detail |
|-------|--------|
| **Dockerfile** | File yang berisi instruksi membuat image |
| **docker-compose.yml** | File untuk menjalankan multi-container |
| **.env** | File untuk variabel environment (sensitive data) |
| **Port Mapping** | `host_port:container_port` |
| **Volume** | Penyimpanan data yang persisten |
| **Network** | Nama container = hostname di dalam Docker |
| **Development** | `docker-compose up` (attach logs) |
| **Production** | `docker-compose up -d` (detach) |

---

## 🎓 Learning Resources

- 📚 [Docker Official Documentation](https://docs.docker.com/)
- 📚 [Docker Compose Documentation](https://docs.docker.com/compose/)
- 🎥 [Docker Tutorial - Programiz](https://www.programiz.com/docker)
- 🎥 [Play with Docker Classroom](https://training.play-with-docker.com/)

---

**Happy Dockering! 🐳**
