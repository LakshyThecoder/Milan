# ApexOS Deployment Guide

> Production-ready deployment for Vultr VM + Serverless Inference
> 
> **Target:** Vultr Award @ AI Agent Olympics 2026

---

## 🚀 Quick Deploy (5 minutes)

```bash
# 1. SSH into your Vultr VM
ssh root@your.vultr.ip.address

# 2. Install Docker & Docker Compose
curl -fsSL https://get.docker.com | sh
apt-get install docker-compose-plugin -y

# 3. Clone repository
git clone https://github.com/yourusername/apexos.git
cd apexos

# 4. Configure environment
cp .env.example .env.local
cp server/.env.example server/.env
nano server/.env  # Add your API keys

# 5. Deploy
docker compose up -d

# 6. Verify
curl http://localhost:3001/health
```

---

## 📋 Pre-Deployment Checklist

### ✅ Vultr VM Setup
- [ ] Vultr VM created (Ubuntu 22.04, 2GB+ RAM, 1 vCPU)
- [ ] Domain pointed to VM IP (optional but recommended)
- [ ] Firewall configured (ports 80, 443, 3001)
- [ ] SSH key authentication enabled

### ✅ API Keys Obtained
- [ ] Vultr API Key (Serverless Inference)
- [ ] Gemini API Key
- [ ] Speechmatics API Key
- [ ] Neon PostgreSQL connection string
- [ ] JWT Secret generated (`openssl rand -base64 32`)

### ✅ Environment Configured
- [ ] `server/.env` populated with all keys
- [ ] `VITE_API_URL` set to production backend URL
- [ ] Database migrations ready

---

## 🖥️ Vultr VM Configuration

### 1. Create VM Instance

**Vultr Dashboard → Deploy → Cloud Compute**

| Setting | Recommendation |
|---------|---------------|
| **Location** | Closest to your users (e.g., Milan for EU) |
| **OS** | Ubuntu 22.04 LTS |
| **Plan** | 2GB RAM / 1 vCPU / 55GB SSD (minimum) |
| **Features** | ✅ IPv6, ✅ Auto Backups |
| **SSH Key** | Add your public key |

**Cost:** ~$12/month (use $200 hackathon credits)

### 2. Initial Server Setup

```bash
# Update system
apt update && apt upgrade -y

# Create non-root user (recommended)
adduser apexos
usermod -aG sudo apexos
su - apexos

# Install essential packages
sudo apt install -y curl wget git nano ufw fail2ban

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3001/tcp  # Backend API
sudo ufw enable
```

### 3. Install Docker

```bash
# Official Docker install script
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Verify
docker --version  # Docker 24.0+
docker compose version  # Docker Compose v2+
```

---

## 🐳 Docker Deployment

### Option 1: Docker Compose (Recommended)

```yaml
# docker-compose.yml (already in repo)
version: '3.9'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - '80:80'
    environment:
      - VITE_API_URL=http://backend:3001
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    build:
      context: ./server
      dockerfile: Dockerfile
    ports:
      - '3001:3001'
    env_file:
      - ./server/.env
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ['CMD', 'wget', '-qO-', 'http://localhost:3001/health']
      interval: 30s
      timeout: 10s
      retries: 3
```

**Deploy:**
```bash
docker compose up -d
docker compose logs -f backend  # Watch logs
docker compose ps               # Check status
```

### Option 2: Manual Docker Build

```bash
# Build backend
cd server
docker build -t apexos-backend .

# Run backend
docker run -d \
  --name apexos-backend \
  -p 3001:3001 \
  --env-file .env \
  -e NODE_ENV=production \
  --restart unless-stopped \
  apexos-backend

# Build frontend
cd ..
docker build -f Dockerfile.frontend -t apexos-frontend .

# Run frontend
docker run -d \
  --name apexos-frontend \
  -p 80:80 \
  -e VITE_API_URL=http://your-domain.com:3001 \
  --restart unless-stopped \
  apexos-frontend
```

---

## 🔒 SSL/TLS with Let's Encrypt

### Using Certbot + Nginx

```bash
# Install Nginx
sudo apt install nginx certbot python3-certbot-nginx -y

# Create Nginx config
sudo nano /etc/nginx/sites-available/apexos
```

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    location / {
        proxy_pass http://localhost:80;  # Frontend container
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /api {
        proxy_pass http://localhost:3001;  # Backend container
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/apexos /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal test
sudo certbot renew --dry-run
```

---

## 🗄️ Database Migration

### Neon PostgreSQL Setup

```bash
# 1. Create database in Neon Dashboard
# 2. Get connection string
# 3. Set in server/.env

# Run migrations
cd server
npx prisma migrate deploy

# Or use Docker
docker compose exec backend npx prisma migrate deploy

# Verify
docker compose exec backend npx prisma studio  # Opens on port 5555
```

### Database Backup Strategy

```bash
# Automated daily backups (add to crontab)
0 2 * * * pg_dump "$DATABASE_URL" | gzip > /backups/apexos-$(date +\%Y\%m\%d).sql.gz

# Manual backup
docker compose exec backend pg_dump "$DATABASE_URL" > backup.sql

# Restore
docker compose exec backend psql "$DATABASE_URL" < backup.sql
```

---

## 📊 Monitoring & Logging

### Health Monitoring

```bash
# Set up cron job for health checks
*/5 * * * * curl -f http://localhost:3001/health || docker compose restart backend
```

### Log Aggregation

```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Log rotation
docker run -d \
  --name logrotate \
  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \
  -v /etc/logrotate.d:/etc/logrotate.d \
  logrotate/logrotate
```

### Performance Monitoring

```bash
# Install Node Exporter for Prometheus (advanced)
docker run -d \
  --name node-exporter \
  -p 9100:9100 \
  --restart unless-stopped \
  prom/node-exporter
```

---

## 🔧 Troubleshooting Deployment

### Issue: "Cannot connect to backend"

```bash
# Check if backend is running
docker compose ps

# Check backend logs
docker compose logs backend

# Test health endpoint
curl http://localhost:3001/health

# Check if port 3001 is open
sudo netstat -tlnp | grep 3001
```

### Issue: "Database connection failed"

```bash
# Verify DATABASE_URL format
# Should be: postgresql://user:pass@host.neon.tech/db?sslmode=require

# Test connection from container
docker compose exec backend node -e "
const {PrismaClient} = require('@prisma/client');
const prisma = new PrismaClient();
prisma.\$queryRaw\`SELECT 1\`.then(() => console.log('✅ DB OK')).catch(e => console.error('❌', e));
"
```

### Issue: "AI responses not working"

```bash
# Check API keys in environment
docker compose exec backend env | grep -E '(VULTR|GEMINI)'

# Test Vultr connectivity
curl -H "Authorization: Bearer $VULTR_API_KEY" \
  https://api.vultrinference.com/v1/models

# Check backend logs for AI errors
docker compose logs backend | grep -i error
```

### Issue: "Frontend not loading"

```bash
# Check if frontend container is running
docker compose ps

# Check frontend logs
docker compose logs frontend

# Verify VITE_API_URL is set correctly
docker compose exec frontend env | grep VITE_API_URL
```

---

## 🚀 Production Optimizations

### 1. Enable Gzip Compression

```nginx
# In nginx.conf
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css text/xml application/json application/javascript application/rss+xml application/atom+xml image/svg+xml;
```

### 2. Configure Caching

```nginx
# Static assets caching
location /assets {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# API responses (short cache)
location /api {
    expires 1m;
    add_header Cache-Control "public, must-revalidate";
}
```

### 3. Database Connection Pooling

```javascript
// In server/src/index.js (already configured via Prisma)
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

### 4. PM2 Alternative (if not using Docker)

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server/src/index.js --name apexos-api
pm2 startup
pm2 save

# Monitor
pm2 monit
pm2 logs apexos-api
```

---

## 🎯 Post-Deployment Verification

### Critical Checks

```bash
# 1. Health endpoint returns healthy
curl https://your-domain.com/health | jq

# 2. All APIs responding
# Expected: checks.vultr.status === 'ok' or 'configured'

# 3. Frontend loads
curl -I https://your-domain.com

# 4. Authentication works
curl -X POST https://your-domain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!","name":"Test"}'

# 5. AI chat responds (requires auth token)
curl -X POST https://your-domain.com/api/agents/AGENT_ID/chat \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello"}'
```

### Performance Benchmarks

| Metric | Target | Test Command |
|--------|--------|--------------|
| Health Check | < 500ms | `time curl /health` |
| AI Response | < 5s | `time curl /api/agents/ID/chat` |
| Page Load | < 2s | Lighthouse audit |
| DB Query | < 100ms | Prisma logs |

---

## 📈 Scaling for Demo Day

### Handle Traffic Spikes

```bash
# Scale backend horizontally (if using Docker Swarm/K8s)
docker compose up -d --scale backend=3

# Or use nginx load balancing
upstream backend {
    server localhost:3001;
    server localhost:3002;
    server localhost:3003;
}
```

### Database Read Replicas (if needed)

```bash
# Neon supports read replicas
# Update connection string in .env
DATABASE_URL=postgresql://.../db?sslmode=require&connection_limit=20
```

---

## 🏆 Hackathon Judging Prep

### Demo Environment Setup

```bash
# Create demo user for judges
# Login: demo@apexos.ai / DemoJudge2026!

# Pre-populate with sample data
npm run db:seed

# Enable demo mode (fallback responses if APIs fail)
# Already built into src/lib/api.js
```

### Backup Plan

```bash
# If primary VM fails, have backup ready:
# 1. Snapshot VM before demo
# 2. Keep local Docker version running as backup
# 3. Demo mode works without any APIs
```

---

## 📚 Related Documentation

- [API Documentation](API_DOCUMENTATION.md) - Complete API reference
- [Testing Guide](TESTING.md) - How to test deployment
- [Security Guide](SECURITY.md) - Production security
- [Architecture](ARCHITECTURE.md) - System design

---

## 🆘 Emergency Contacts

| Service | Support URL | Hackathon Help |
|---------|-------------|----------------|
| Vultr | https://www.vultr.com/docs/ | Discord: Vultr Community |
| Neon | https://neon.tech/docs/ | GitHub Discussions |
| Gemini | https://ai.google.dev/docs | Google AI Forum |

---

**Deploy with confidence. Demo with pride. Win with Vultr. 🚀**

**Built for AI Agent Olympics @ Milan AI Week 2026**
