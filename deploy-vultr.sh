#!/bin/bash
# ═══════════════════════════════════════════════════════════════
# Cortex — Full-Stack Deploy to Vultr VM
# Server: 66.42.115.212 (Ubuntu 22.04, 2 vCPU, 8GB RAM)
# ═══════════════════════════════════════════════════════════════
set -e

VM_IP="66.42.115.212"
VM_USER="root"
VM_PASS="6T*bJ?Y*.fPkDkam"
APP_DIR="/opt/cortex"

echo "🚀 Cortex — Deploying to Vultr VM at $VM_IP"

# ── 1. Build frontend ──
echo "📦 Building frontend..."
npm run build

# ── 2. Package backend ──
echo "📦 Packaging server..."
cd server
npm install --omit=dev 2>/dev/null || npm install
cd ..

# ── 3. Create remote setup script ──
cat > /tmp/apexos-setup.sh << 'REMOTE_SCRIPT'
#!/bin/bash
set -e
echo "🔧 Setting up Vultr VM..."

# Install Node.js 20 LTS
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
node -v

# Install PM2
npm install -g pm2 2>/dev/null || true

# Install nginx
apt-get install -y nginx 2>/dev/null || true

# Create app directory
mkdir -p /opt/cortex/backend
mkdir -p /opt/cortex/frontend

echo "✅ VM setup complete"
REMOTE_SCRIPT

# ── 4. Upload and run setup via ssh ──
echo "🔌 Connecting to Vultr VM..."
sshpass -p "$VM_PASS" ssh -o StrictHostKeyChecking=no "$VM_USER@$VM_IP" "bash -s" < /tmp/cortex-setup.sh

# ── 5. Upload backend ──
echo "📤 Uploading backend..."
sshpass -p "$VM_PASS" rsync -avz --exclude=node_modules --exclude=.git \
  server/ "$VM_USER@$VM_IP:$APP_DIR/backend/"

# ── 6. Upload frontend dist ──
echo "📤 Uploading frontend..."
sshpass -p "$VM_PASS" rsync -avz \
  dist/ "$VM_USER@$VM_IP:$APP_DIR/frontend/"

# ── 7. Remote: install deps + configure + start ──
sshpass -p "$VM_PASS" ssh -o StrictHostKeyChecking=no "$VM_USER@$VM_IP" << 'DEPLOY'
cd /opt/cortex/backend

# Copy production env
cp .env.production .env 2>/dev/null || true

# Install production dependencies
npm install --omit=dev

# Generate Prisma client
npx prisma generate

# Run DB migrations
npx prisma db push --skip-generate 2>/dev/null || npx prisma migrate deploy 2>/dev/null || true

# Configure nginx to serve frontend + proxy backend
cat > /etc/nginx/sites-available/cortex << 'NGINX'
server {
    listen 80;
    server_name _;

    # Frontend
    root /opt/cortex/frontend;
    index index.html;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
    }

    # WebSocket proxy
    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Health check
    location /health {
        proxy_pass http://localhost:3001;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;
}
NGINX

ln -sf /etc/nginx/sites-available/cortex /etc/nginx/sites-enabled/cortex
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Start backend with PM2
pm2 delete cortex-backend 2>/dev/null || true
pm2 start src/index.js --name cortex-backend \
  --max-memory-restart 512M \
  --restart-delay 3000 \
  --exp-backoff-restart-delay=100

pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null | tail -1 | bash 2>/dev/null || true

echo "✅ Cortex deployed!"
echo "🌐 Frontend: http://66.42.115.212"
echo "⚡ Backend API: http://66.42.115.212/api"
echo "🏥 Health: http://66.42.115.212/health"
pm2 status
DEPLOY

echo ""
echo "═══════════════════════════════════════════════"
echo "✅ DEPLOYMENT COMPLETE"
echo "═══════════════════════════════════════════════"
echo "🌐 Live URL:    http://66.42.115.212"
echo "⚡ API:         http://66.42.115.212/api"
echo "🏥 Health:      http://66.42.115.212/health"
echo "🤖 Vultr AI:    ACTIVE (905a3455...)"
echo "🔥 Judge URL:   http://66.42.115.212"
echo "═══════════════════════════════════════════════"
