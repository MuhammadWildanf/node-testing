# 🌐 DOCKER DEPLOYMENT KE VPS (UBUNTU) - STEP-BY-STEP

## 📌 Target
Deploy aplikasi Node.js + MySQL + Nginx ke VPS Ubuntu dan buat online production-ready.

---

## 🎯 TARGET AKHIR

```
┌──────────────────────────────────────┐
│ Internet User                        │
│ https://yourdomain.com               │
└──────────────┬───────────────────────┘
               │
        ┌──────▼──────┐
        │ VPS Ubuntu  │
        ├──────────────┤
        │ Docker      │
        │ ├─ Nginx    │ (Port 80/443)
        │ ├─ Node.js  │ (Port 3000 internal)
        │ └─ MySQL    │ (Port 3306 internal)
        └──────────────┘
```

---

## 📋 REQUIREMENT

### VPS Spesifikasi Minimal
- **OS:** Ubuntu 20.04 / 22.04 LTS
- **CPU:** 1 vCore (2 vCore recommended)
- **RAM:** 1 GB (2 GB recommended)
- **Storage:** 20 GB SSD
- **Bandwidth:** Unlimited / 1 TB+

### VPS Provider Rekomendasi
- DigitalOcean (droplet)
- AWS (EC2)
- Linode
- Vultr
- IDCloudHost (Indonesia)
- Hetzner

### Biaya Estimasi
- DigitalOcean: $4-6/bulan
- Linode: $5-10/bulan
- AWS Free Tier: Gratis (1 tahun)

---

## 🔧 STEP 1 — SETUP VPS INITIAL

### 1.1 SSH Login ke VPS

```bash
# Windows PowerShell atau Terminal Linux/Mac
ssh root@your_vps_ip

# Untuk first login, gunakan password dari email VPS provider
# Atau jika ada SSH key:
ssh -i /path/to/private_key root@your_vps_ip
```

### 1.2 Update System

```bash
# Update package list
apt update

# Upgrade packages
apt upgrade -y

# Remove unnecessary packages
apt autoremove -y

# Install basic tools
apt install -y curl wget git nano htop
```

### 1.3 Configure Firewall

```bash
# Enable UFW (Uncomplicated Firewall)
ufw enable

# Allow SSH (CRITICAL! Jangan lupa!)
ufw allow 22/tcp

# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS
ufw allow 443/tcp

# Check status
ufw status
```

Output:
```
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                     ALLOW       Anywhere
```

### 1.4 Create Non-Root User (Recommended)

```bash
# Create new user
adduser appuser

# Add to sudo group
usermod -aG sudo appuser

# Switch to new user
su - appuser

# Verify
sudo whoami
# Output: root
```

---

## 🐳 STEP 2 — INSTALL DOCKER

### 2.1 Install Docker CE (Community Edition)

```bash
# Download Docker install script
curl -fsSL https://get.docker.com -o get-docker.sh

# Run script
sudo sh get-docker.sh

# Add user ke docker group (agar bisa pakai docker tanpa sudo)
sudo usermod -aG docker $USER

# Apply new group
newgrp docker

# Verify
docker --version

# Output: Docker version XX.X.X, build XXXXX
```

### 2.2 Install Docker Compose

```bash
# Install via apt
sudo apt install -y docker-compose-plugin

# Or via pip (alternative)
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify
docker compose version

# Output: Docker Compose version v2.x.x
```

### 2.3 Enable Docker Service

```bash
# Auto-start Docker on system boot
sudo systemctl enable docker

# Start Docker now
sudo systemctl start docker

# Check status
sudo systemctl status docker
```

---

## 📂 STEP 3 — UPLOAD PROJECT KE VPS

### Option A: Clone dari GitHub

```bash
# Create directory untuk aplikasi
sudo mkdir -p /var/www/node-docker
cd /var/www/node-docker

# Clone repository
sudo git clone https://github.com/your-username/node-docker.git .

# Set permissions
sudo chown -R $USER:$USER /var/www/node-docker

# Verify
ls -la

# Output:
# Dockerfile
# docker-compose.yml
# index.js
# package.json
# etc...
```

### Option B: Upload via SFTP

```bash
# Dari local machine (Windows/Mac/Linux)
sftp appuser@your_vps_ip

sftp> mkdir /var/www/node-docker
sftp> cd /var/www/node-docker
sftp> put -r * .
sftp> quit
```

### Option C: SCP (Secure Copy)

```bash
# Dari local machine
scp -r ./node-docker appuser@your_vps_ip:/var/www/

# Verify di VPS
ssh appuser@your_vps_ip
ls -la /var/www/node-docker
```

---

## ⚙️ STEP 4 — CONFIGURE ENVIRONMENT

### 4.1 Create .env File

```bash
cd /var/www/node-docker

# Create .env file
sudo nano .env
```

Isi dengan:
```env
# ========== NODE ENVIRONMENT ==========
NODE_ENV=production
PORT=3000

# ========== DATABASE ==========
DB_HOST=mysql
DB_PORT=3306
DB_USER=appuser
DB_PASSWORD=your_strong_password_min_16_chars_here
DB_ROOT_PASSWORD=root_strong_password_min_16_chars_here
DB_NAME=production_db

# ========== JWT/AUTH ==========
JWT_SECRET=your_jwt_secret_key_here_min_32_chars
JWT_EXPIRY=7d

# ========== SECURITY ==========
CORS_ORIGIN=https://yourdomain.com
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

Simpan: `Ctrl+X` → `Y` → `Enter`

### 4.2 Generate Strong Passwords

```bash
# Generate password
openssl rand -base64 32

# Output: example: Aj2k9L8mN3pQrS4tU5vW6xY7zAbCdEfGhIj

# Copy password ke .env file
```

### 4.3 Set File Permissions

```bash
# Only owner can read .env
chmod 600 /var/www/node-docker/.env

# Verify
ls -la .env
# Output: -rw------- 1 appuser appuser ... .env
```

---

## 🚀 STEP 5 — BUILD & RUN DOCKER

### 5.1 Verify Docker Compose File

```bash
# Navigate to project
cd /var/www/node-docker

# Check docker-compose.yml syntax
docker compose config

# If no error, output: (full config)
```

### 5.2 Build & Start Services

```bash
# Build image & start containers (run in background)
docker compose up -d --build

# Monitor build progress
docker compose logs -f

# Wait 1-2 minutes for containers to fully start
```

### 5.3 Verify All Services Running

```bash
# Check containers
docker compose ps

# Output:
# NAME         STATUS
# node-app     Up 2 minutes (healthy)
# nginx-proxy  Up 2 minutes
# mysql-db     Up 2 minutes (healthy)
```

### 5.4 Check Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f app
docker compose logs -f mysql

# View last 50 lines
docker compose logs --tail=50 app
```

---

## 🌐 STEP 6 — TEST CONNECTION

### 6.1 Test dari VPS Terminal

```bash
# Test HTTP connection
curl http://localhost:3000

# Output: ✅ Node.js + MySQL via Docker Compose 🐳🔥
```

### 6.2 Test dari Local Machine

```bash
# Windows PowerShell atau Terminal
curl http://your_vps_ip

# Jika port 3000 exposed:
curl http://your_vps_ip:3000
```

---

## 🌍 STEP 7 — SETUP DOMAIN & DNS

### 7.1 Point Domain ke VPS IP

```bash
# Di DNS provider (Namecheap, Cloudflare, etc)

# Add A Record:
Type: A
Name: yourdomain.com  (atau @)
Value: your_vps_ip
TTL: 3600

# Add CNAME Record (optional, untuk www):
Type: CNAME
Name: www
Value: yourdomain.com
TTL: 3600
```

### 7.2 Verify DNS Resolving

```bash
# Wait 1-5 minutes untuk DNS propagate

# Verify dari VPS
nslookup yourdomain.com

# Output:
# Non-authoritative answer:
# Name: yourdomain.com
# Address: your_vps_ip
```

### 7.3 Test Domain Access

```bash
# Test HTTP
curl http://yourdomain.com

# Test HTTPS (akan error karena belum ada SSL)
curl https://yourdomain.com
# EXPECTED ERROR: certificate verify failed
```

---

## 🔒 STEP 8 — SETUP SSL/TLS (Let's Encrypt)

### 8.1 Install Certbot

```bash
# Install certbot
sudo apt install -y certbot python3-certbot-nginx

# Or for docker setup:
# Skip this step, gunakan docker certbot di docker-compose.yml
```

### 8.2 Generate Certificate (Standalone)

```bash
# Temporarily stop Nginx
docker compose stop nginx

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Email: admin@yourdomain.com
# Agree to ToS: Y
# Share email: N

# Certificates generated at:
# /etc/letsencrypt/live/yourdomain.com/
```

### 8.3 Configure Nginx untuk SSL

Update `nginx/default.conf` dengan file dari Step 02-Docker-Production.md

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # ... rest of config
}
```

### 8.4 Restart Docker Compose

```bash
# Copy certificates ke docker volume (if using docker certbot)
# Or mount dari /etc/letsencrypt di docker-compose.yml

docker compose up -d

# Verify SSL
curl https://yourdomain.com

# Output: ✅ Node.js + MySQL via Docker Compose 🐳🔥
```

### 8.5 Auto-Renew SSL Certificate

```bash
# Create renewal cron job
sudo nano /etc/cron.d/certbot-renew

# Add:
0 2 * * * root /usr/bin/certbot renew --quiet && docker compose -f /var/www/node-docker/docker-compose.yml restart nginx
```

---

## 📊 STEP 9 — MONITORING & LOGS

### 9.1 View Logs

```bash
# Real-time logs dari semua service
cd /var/www/node-docker
docker compose logs -f

# Specific service
docker compose logs -f app
docker compose logs -f mysql
docker compose logs -f nginx

# Grep specific error
docker compose logs app | grep -i error
```

### 9.2 Container Stats

```bash
# Real-time CPU, memory usage
docker stats

# Specific container
docker stats node-app
```

### 9.3 Database Health

```bash
# Check MySQL connection
docker compose exec mysql mysqladmin ping -u appuser -p

# List databases
docker compose exec mysql mysql -u appuser -p -e "SHOW DATABASES;"

# Backup database
docker compose exec mysql mysqldump -u appuser -p appdb > /backup/db_$(date +%Y%m%d).sql
```

### 9.4 Setup Log Rotation

```bash
# Create logrotate config
sudo nano /etc/logrotate.d/docker-compose-logs

# Add:
/var/lib/docker/containers/*/*-json.log {
  daily
  rotate 7
  compress
  delaycompress
  create 0644 root root
}
```

---

## 🔄 STEP 10 — MAINTENANCE & AUTO-START

### 10.1 Setup Auto-Start on Reboot

Update `docker-compose.yml`:
```yaml
services:
  app:
    restart: always  # ✅ Auto-restart jika crash
  nginx:
    restart: always
  mysql:
    restart: always
```

```bash
# Enable Docker service auto-start
sudo systemctl enable docker

# Verify
sudo systemctl is-enabled docker
# Output: enabled
```

### 10.2 Regular Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-docker-db.sh

# Add:
#!/bin/bash
BACKUP_DIR="/var/backups/docker-db"
mkdir -p $BACKUP_DIR
cd /var/www/node-docker
docker compose exec -T mysql mysqldump -u appuser -p$DB_PASSWORD appdb > $BACKUP_DIR/db_$(date +%Y%m%d_%H%M%S).sql
# Keep only last 7 days
find $BACKUP_DIR -mtime +7 -delete

# Make executable
sudo chmod +x /usr/local/bin/backup-docker-db.sh

# Add to crontab (daily at 2 AM)
0 2 * * * /usr/local/bin/backup-docker-db.sh
```

### 10.3 Monitor Disk Space

```bash
# Check disk usage
df -h

# Check Docker storage
docker system df

# Clean up unused data
docker system prune -a --volumes  # CAUTION!
```

### 10.4 Update Docker & Images

```bash
# Update Docker Engine
sudo apt update && sudo apt upgrade -y docker-ce

# Pull latest images
docker compose pull

# Rebuild & restart
docker compose up -d --build
```

---

## 🐛 TROUBLESHOOTING

### ❌ Error: "Cannot connect to Docker daemon"

```
Cannot connect to the Docker daemon at unix:///var/run/docker.sock
```

**Solusi:**
```bash
# Start Docker
sudo systemctl start docker

# Add user ke docker group
sudo usermod -aG docker $USER
newgrp docker
```

---

### ❌ Error: "Port 80 already in use"

```
Error: bind: address already in use
```

**Solusi:**
```bash
# Cek service apa pakai port 80
sudo lsof -i :80

# Kill process
sudo kill -9 <PID>

# Or pakai port lain
docker compose up -d
```

---

### ❌ Error: "Cannot connect to MySQL"

```
ERROR 2003 (HY000): Can't connect to MySQL server
```

**Solusi:**
```bash
# Check MySQL container
docker compose ps

# Check MySQL logs
docker compose logs mysql

# Verify hostname
docker compose exec app ping mysql

# Test connection
docker compose exec app mysql -h mysql -u appuser -p -e "SELECT 1;"
```

---

### ❌ SSL Certificate Error

```
error:14094410:SSL routines:SSL3_READ_BYTES:sslv3 alert handshake failure
```

**Solusi:**
```bash
# Check certificate
sudo certbot certificates

# Renew manually
sudo certbot renew --force-renewal

# Restart nginx
docker compose restart nginx
```

---

### ❌ Node.js Application Crash

```
docker compose ps
# STATUS: Exited (1)
```

**Solusi:**
```bash
# Check logs
docker compose logs app

# Restart
docker compose restart app

# Or rebuild
docker compose up -d --build
```

---

## ✅ FINAL CHECKLIST

- [ ] SSH login working
- [ ] Firewall configured (ports 22, 80, 443 open)
- [ ] Docker installed & running
- [ ] Project uploaded to `/var/www/node-docker`
- [ ] `.env` created dengan password yang kuat
- [ ] `docker compose up -d --build` successful
- [ ] All containers running: `docker compose ps`
- [ ] HTTP connection: `curl http://localhost:3000`
- [ ] Domain pointed to VPS IP
- [ ] SSL certificate installed
- [ ] HTTPS working: `https://yourdomain.com`
- [ ] Auto-restart policy enabled
- [ ] Backup strategy in place
- [ ] Monitoring logs configured
- [ ] Certificate renewal scheduled

---

## 📈 PERFORMANCE OPTIMIZATION

### 1. Database Optimization
```bash
# SSH ke MySQL
docker compose exec mysql mysql -u root -p

# Show indexes
SHOW INDEX FROM users;

# Add index jika needed
ALTER TABLE users ADD INDEX idx_email (email);
```

### 2. Node.js Optimization
```javascript
// index.js
const cluster = require('cluster');
const os = require('os');

if (cluster.isMaster) {
  // Fork workers
  for (let i = 0; i < os.cpus().length; i++) {
    cluster.fork();
  }
} else {
  // Start server
  // ...
}
```

### 3. Nginx Caching
```nginx
location ~* \.(js|css|png|jpg)$ {
  expires 1y;
  add_header Cache-Control "public, immutable";
}
```

---

## 🚨 SECURITY HARDENING

### 1. Disable Root Login
```bash
sudo nano /etc/ssh/sshd_config

# Change:
# PermitRootLogin no
# PasswordAuthentication no

sudo systemctl restart sshd
```

### 2. Setup SSH Key Authentication
```bash
# Local machine
ssh-keygen -t rsa -b 4096 -f ~/.ssh/vps_key

# Copy to VPS
ssh-copy-id -i ~/.ssh/vps_key appuser@your_vps_ip

# Test
ssh -i ~/.ssh/vps_key appuser@your_vps_ip
```

### 3. Fail2Ban (Prevent Brute Force)
```bash
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
```

---

## 🎓 NEXT STEPS

1. Setup CI/CD (GitHub Actions untuk auto-deploy)
2. Configure monitoring (Prometheus + Grafana)
3. Setup error tracking (Sentry)
4. Database replication (backup server)
5. Load balancing (multiple servers)
6. Kubernetes migration (scaling)

---

## 📚 RESOURCES

- 📖 [Docker Docs](https://docs.docker.com/)
- 📖 [Docker Compose Docs](https://docs.docker.com/compose/)
- 📖 [DigitalOcean Tutorials](https://www.digitalocean.com/community/tutorials/)
- 📖 [Let's Encrypt](https://letsencrypt.org/)
- 🎥 [Linux Basics](https://www.youtube.com/results?search_query=linux+basics+tutorial)

---

## 💬 SUPPORT

Jika ada masalah:
1. Cek logs: `docker compose logs -f`
2. Verify config: `docker compose config`
3. Check stack overflow
4. Community forum

---

**Congratulations! Aplikasi Anda sekarang LIVE! 🎉**

