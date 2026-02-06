# 🚀 DOCKER PRODUCTION SETUP (Nginx, SSL, Security)

## 📌 Tujuan
Panduan lengkap setup Docker untuk production-ready dengan:
- ✅ Nginx reverse proxy
- ✅ Security best practices
- ✅ Environment management
- ✅ Database migration
- ✅ Monitoring & maintenance

---

## 🎯 Arsitektur Production

```
┌────────────────────────────────────────────────┐
│ Internet (Port 80, 443)                        │
└─────────────────┬────────────────────────────┘
                  │
        ┌─────────▼──────────┐
        │ Nginx (Port 80/443)│ (Reverse Proxy)
        └─────────┬──────────┘
                  │
        ┌─────────▼──────────┐
        │ Node.js (Port 3000)│ (Internal only)
        └─────────┬──────────┘
                  │
        ┌─────────▼──────────┐
        │ MySQL (Port 3306)  │ (Internal only)
        └────────────────────┘

Key: Database & Node.js tidak terbuka ke internet!
     Hanya Nginx yang exposed ke public
```

---

## 🔧 STEP 1 — NGINX (Reverse Proxy)

### Kenapa Perlu Nginx?

```
❌ TANPA NGINX (Tidak Production-Ready):
┌─────────────────────────────────────┐
│ Internet → Node.js:3000 directly    │
└─────────────────────────────────────┘
Masalah:
- Backend exposed langsung
- Tidak bisa handle SSL/TLS
- Tidak bisa multi-worker
- Rawan security issues
- File static tidak efficient

✅ DENGAN NGINX (Production-Ready):
┌─────────────────────────────────────┐
│ Internet → Nginx:80/443             │
│           (Reverse Proxy)           │
│           → Node.js:3000 (internal) │
└─────────────────────────────────────┘
Keuntungan:
- Backend tersembunyi
- Handle SSL/TLS
- Load balancing
- Cache static files
- Compression
- Security headers
```

### File: `nginx/default.conf`

```nginx
# Upstream Node.js app
upstream nodejs_app {
    server app:3000;  # Nama container Node.js
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name _;
    
    location / {
        return 301 https://$host$request_uri;
    }
    
    # Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    # SSL Certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_timeout 10m;
    ssl_session_cache shared:SSL:10m;
    ssl_session_tickets off;
    
    # HSTS (HTTP Strict Transport Security)
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    
    # Security Headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Compression
    gzip on;
    gzip_types text/plain text/css text/javascript application/json;
    gzip_min_length 1000;
    
    # Root location
    location / {
        proxy_pass http://nodejs_app;
        
        # Headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # Timeout
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Cache static files
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://nodejs_app;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }
}
```

### File: `docker-compose.yml` (Updated)

```yaml
version: '3.8'

services:
  # ========== SERVICE 1: NODE.JS APP ==========
  app:
    build: .
    container_name: node-app
    restart: always
    
    # Tidak expose port ke host! (Internal only)
    # ports: HAPUS
    #   - "3000:3000"
    
    volumes:
      - .:/app
      - /app/node_modules
    
    env_file:
      - .env
    
    depends_on:
      mysql:
        condition: service_healthy
    
    # Health check
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 10s
      timeout: 5s
      retries: 5
    
    networks:
      - backend

  # ========== SERVICE 2: NGINX ==========
  nginx:
    image: nginx:alpine
    container_name: nginx-proxy
    restart: always
    
    # Expose hanya ke internet
    ports:
      - "80:80"
      - "443:443"
    
    volumes:
      # Config
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      
      # SSL certificates (untuk Let's Encrypt)
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
      
      # Optional: serve static files
      # - ./public:/usr/share/nginx/html:ro
    
    depends_on:
      - app
    
    networks:
      - backend

  # ========== SERVICE 3: MYSQL DATABASE ==========
  mysql:
    image: mysql:8.0
    container_name: mysql-db
    restart: always
    
    # Tidak expose ke host (internal only)
    # ports: HAPUS
    #   - "3306:3306"
    
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    
    volumes:
      - mysql_data:/var/lib/mysql
      # Optional: Auto import SQL
      # - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
    
    networks:
      - backend

# ========== VOLUMES ==========
volumes:
  mysql_data:
    driver: local

# ========== NETWORKS ==========
networks:
  backend:
    driver: bridge
```

---

## 🔐 STEP 2 — SECURITY & ENVIRONMENT MANAGEMENT

### File: `.env` (Production)

```env
# ========== NODE ENVIRONMENT ==========
NODE_ENV=production
PORT=3000

# ========== DATABASE ==========
DB_HOST=mysql              # Internal container name
DB_PORT=3306
DB_USER=appuser
DB_PASSWORD=strong_password_here_min_16_chars
DB_ROOT_PASSWORD=root_password_min_16_chars
DB_NAME=production_db

# ========== JWT/AUTH ==========
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=7d

# ========== SECURITY ==========
CORS_ORIGIN=https://yourdomain.com
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# ========== LOG LEVEL ==========
LOG_LEVEL=info
```

### Security Best Practices

```yaml
# docker-compose.yml
mysql:
  environment:
    # ✅ DO: Use strong password
    MYSQL_PASSWORD: ${DB_PASSWORD}  # Min 16 chars, alphanumeric + symbols
    MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
  
  # ❌ DON'T: Hardcode passwords
  # MYSQL_PASSWORD: secret123
```

### Password Generator
```bash
# Generate strong password
openssl rand -base64 32
```

### File: `.gitignore`

```gitignore
# Environment
.env
.env.local
.env.production.local
.env.*.local

# Node
node_modules/
npm-debug.log
yarn-error.log

# OS
.DS_Store
Thumbs.db

# Build
dist/
build/

# Logs
logs/
*.log

# SSL Certificates
certbot/conf/
certbot/www/

# Docker
docker-compose.override.yml
```

---

## 🚀 STEP 3 — DATABASE MIGRATION & SEEDING

### File: `migrate.js`

```javascript
const mysql = require('mysql2/promise');

async function migrate() {
    let connection;
    
    try {
        // Connect with retry
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        console.log("✅ Connected to database");

        // Create tables
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        console.log("✅ Table 'users' ready");

        // Create index
        await connection.execute(`
            CREATE INDEX IF NOT EXISTS idx_email ON users(email)
        `);

        console.log("✅ Indexes created");

        await connection.end();
        console.log("✅ Migration completed");
        process.exit(0);

    } catch (error) {
        console.error("❌ Migration failed:", error.message);
        if (connection) await connection.end();
        process.exit(1);
    }
}

migrate();
```

### File: `seed.js` (Optional)

```javascript
const mysql = require('mysql2/promise');

async function seed() {
    let connection;
    
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        // Check if data exists
        const [rows] = await connection.execute('SELECT COUNT(*) as count FROM users');
        
        if (rows[0].count > 0) {
            console.log("✅ Data already exists, skipping seed");
            await connection.end();
            return;
        }

        // Insert sample data
        await connection.execute(`
            INSERT INTO users (name, email, password) VALUES
            (?, ?, ?)
        `, ['Admin User', 'admin@example.com', 'hashed_password_here']);

        console.log("✅ Seeding completed");

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error("❌ Seeding failed:", error.message);
        if (connection) await connection.end();
        process.exit(1);
    }
}

seed();
```

### File: `package.json` (Updated)

```json
{
  "name": "node-docker",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "dev": "nodemon index.js",
    "start": "node index.js",
    "migrate": "node migrate.js",
    "seed": "node seed.js",
    "migrate:seed": "npm run migrate && npm run seed"
  },
  "dependencies": {
    "mysql2": "^3.6.0",
    "express": "^4.18.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

### File: `docker-compose.yml` (dengan entrypoint)

```yaml
services:
  app:
    build: .
    # ...
    entrypoint: |
      sh -c "
        npm run migrate:seed &&
        npm start
      "
```

---

## 📊 STEP 4 — MONITORING & MAINTENANCE

### View Logs

```bash
# All services logs
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f nginx
docker-compose logs -f mysql

# Last 100 lines
docker-compose logs -f --tail=100

# Show timestamps
docker-compose logs -f -t
```

### Container Stats

```bash
# Real-time CPU, Memory usage
docker stats

# Specific container
docker stats node-app
```

### Health Checks

```bash
# Check service health
docker ps

# Output:
# STATUS: Up 2 minutes (healthy)
```

### Database Backup

```bash
# Backup database
docker-compose exec mysql mysqldump -u appuser -p$DB_PASSWORD $DB_NAME > backup.sql

# Restore
docker-compose exec -T mysql mysql -u appuser -p$DB_PASSWORD $DB_NAME < backup.sql
```

### Clean Up

```bash
# Remove unused volumes
docker volume prune

# Remove unused images
docker image prune

# Full cleanup (be careful!)
docker-compose down -v
docker system prune -a
```

---

## 🔒 STEP 5 — SSL/TLS (Let's Encrypt)

### Option A: Manual Setup (VPS)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx -y

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Certificates located at:
# /etc/letsencrypt/live/yourdomain.com/
```

### Option B: Docker Certbot (Automated)

```yaml
# docker-compose.yml
certbot:
  image: certbot/certbot
  volumes:
    - ./certbot/conf:/etc/letsencrypt
    - ./certbot/www:/var/www/certbot
  entrypoint: |
    sh -c 'certbot certonly --webroot -w /var/www/certbot
    -d yourdomain.com -d www.yourdomain.com --email admin@yourdomain.com
    --agree-tos --non-interactive --force-renewal'
```

### Auto Renewal Cron

```bash
# Add to crontab (VPS)
0 12 * * * certbot renew --quiet && docker-compose restart nginx
```

---

## ✅ PRODUCTION CHECKLIST

- [ ] Database credentials in `.env` (not hardcoded)
- [ ] `.env` in `.gitignore`
- [ ] Nginx reverse proxy configured
- [ ] SSL/TLS certificates installed
- [ ] Security headers in Nginx
- [ ] Database backup strategy
- [ ] Logging enabled
- [ ] Health checks configured
- [ ] Restart policies set
- [ ] Volumes for persistent data
- [ ] No ports exposed except 80/443
- [ ] Firewall configured
- [ ] Monitor logs regularly
- [ ] Regular backups scheduled

---

## 📚 Next Steps

1. Read: [03-Docker-VPS-Deploy.md](03-Docker-VPS-Deploy.md) - Deploy to VPS
2. Setup CI/CD (GitHub Actions)
3. Configure monitoring (Prometheus, Grafana)
4. Setup error tracking (Sentry)

---

**Keep your production safe! 🔒**
