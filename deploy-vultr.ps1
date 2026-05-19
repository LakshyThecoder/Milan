# ═══════════════════════════════════════════════════════════════
# Cortex — Deploy to Vultr VM from Windows
# VM: 66.42.115.212 (Ubuntu 22.04, 2vCPU, 8GB)
# ═══════════════════════════════════════════════════════════════
$VM_IP   = "66.42.115.212"
$VM_USER = "root"
$VM_PASS = $env:VM_PASS  # set in your shell: $env:VM_PASS = 'your_password'
$APP_DIR = "/opt/cortex"

Write-Host "🚀 Cortex — Vultr VM Deploy" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════" -ForegroundColor DarkGray

# ── 1. Build frontend with production env ──
Write-Host "📦 Building frontend..." -ForegroundColor Yellow
& npm run build
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Build failed" -ForegroundColor Red; exit 1 }
Write-Host "✅ Frontend built" -ForegroundColor Green

# ── 2. Remote setup script ──
$SETUP = @'
#!/bin/bash
set -e

# Install Node 20 if not present
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs
fi

# Install PM2 and nginx
npm install -g pm2 --quiet 2>/dev/null || true
apt-get install -y nginx --quiet 2>/dev/null || true
mkdir -p /opt/cortex/backend /opt/cortex/frontend
echo "SETUP_DONE"
'@

# ── 3. Upload backend server folder via scp ──
Write-Host "📤 Uploading backend to Vultr VM..." -ForegroundColor Yellow

# Create a temp tarball of server dir (excluding node_modules)
$tarFile = "$env:TEMP\cortex-backend.tar.gz"
& tar -czf $tarFile -C "$PSScriptRoot\server" --exclude='node_modules' --exclude='.git' .
if ($LASTEXITCODE -ne 0) {
  Write-Host "⚠️  tar failed, trying 7zip approach..." -ForegroundColor Yellow
}

# Upload via SCP (requires OpenSSH in Windows or use plink)
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "📋 MANUAL DEPLOY STEPS (copy-paste to terminal):" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. SSH into Vultr VM:" -ForegroundColor White
Write-Host "   ssh root@66.42.115.212" -ForegroundColor Green
Write-Host "   Password: <your Vultr root password>" -ForegroundColor Green
Write-Host ""
Write-Host "2. Run this one-liner on the VM:" -ForegroundColor White
Write-Host @"
   curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs nginx && npm install -g pm2 && mkdir -p /opt/cortex/backend /opt/cortex/frontend
"@ -ForegroundColor Green
Write-Host ""
Write-Host "3. From YOUR machine, upload files:" -ForegroundColor White
Write-Host "   scp -r .\server\* root@66.42.115.212:/opt/cortex/backend/" -ForegroundColor Green
Write-Host "   scp -r .\dist\* root@66.42.115.212:/opt/cortex/frontend/" -ForegroundColor Green
Write-Host ""
Write-Host "4. On the VM, start the backend:" -ForegroundColor White
Write-Host @"
   cd /opt/cortex/backend && cp .env.production .env && npm install --omit=dev && npx prisma generate && npx prisma db push && pm2 delete cortex 2>/dev/null; pm2 start src/index.js --name cortex && pm2 save
"@ -ForegroundColor Green
Write-Host ""
Write-Host "5. Configure nginx (on the VM):" -ForegroundColor White
$nginxConf = @"
   cat > /etc/nginx/sites-available/cortex << 'EOF'
server {
    listen 80; server_name _;
    root /opt/cortex/frontend; index index.html;
    location / { try_files \$uri \$uri/ /index.html; }
    location /api/ { proxy_pass http://localhost:3001; proxy_set_header Host \$host; proxy_read_timeout 300s; }
    location /ws { proxy_pass http://localhost:3001; proxy_http_version 1.1; proxy_set_header Upgrade \$http_upgrade; proxy_set_header Connection upgrade; }
    location /health { proxy_pass http://localhost:3001; }
}
EOF
   ln -sf /etc/nginx/sites-available/cortex /etc/nginx/sites-enabled/cortex && rm -f /etc/nginx/sites-enabled/default && nginx -t && systemctl restart nginx
"@
Write-Host $nginxConf -ForegroundColor Green
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "🌐 After deploy, app live at: http://66.42.115.212" -ForegroundColor Cyan
Write-Host "⚡ Vultr Inference: configured in server/.env (VULTR_API_KEY)" -ForegroundColor Cyan
Write-Host "🏆 AI Agent Olympics — Milan AI Week 2026" -ForegroundColor Magenta
