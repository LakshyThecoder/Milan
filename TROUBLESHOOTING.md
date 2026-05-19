# ApexOS Troubleshooting Guide

> Common issues and solutions for development and production

---

## 🚨 Critical Issues

### Issue: Server won't start - "JWT_SECRET is required"

**Error:**
```
❌ FATAL: JWT_SECRET environment variable is required
   Add JWT_SECRET=your_secure_random_string to server/.env
```

**Solution:**
```bash
# Generate a secure secret
cd server
openssl rand -base64 32

# Add to .env
nano .env
# Add line: JWT_SECRET=your_generated_secret_here

# Restart server
npm run dev
```

---

### Issue: "Database connection failed"

**Error:**
```
PrismaClientInitializationError: Can't reach database server
```

**Diagnose:**
```bash
# 1. Check DATABASE_URL format
cat server/.env | grep DATABASE_URL
# Should be: postgresql://user:pass@host.neon.tech/db?sslmode=require

# 2. Test connection from terminal
psql "your_connection_string"

# 3. Check if Neon database is active
# Visit https://console.neon.tech/
```

**Solutions:**

1. **Wrong connection string format:**
   ```bash
   # Must include sslmode=require
   DATABASE_URL=postgresql://user:pass@host.neon.tech/db?sslmode=require
   ```

2. **Database suspended (Neon free tier):**
   - Login to Neon dashboard
   - Click "Start Compute" on your project
   - Wait 2-3 seconds for database to wake up

3. **Firewall blocking:**
   ```bash
   # Check if port 5432 is blocked (should NOT be exposed publicly)
   # Neon uses SSL on standard PostgreSQL port
   ```

---

### Issue: "Vultr API not responding"

**Error:**
```json
{
  "checks": {
    "vultr": { "status": "error", "error": "401 Unauthorized" }
  }
}
```

**Diagnose:**
```bash
# Test Vultr API directly
curl -H "Authorization: Bearer $VULTR_API_KEY" \
  https://api.vultrinference.com/v1/models

# Expected: List of available models
```

**Solutions:**

1. **Invalid API key:**
   - Get key from https://my.vultr.com/ → AI → Serverless Inference
   - Must be active (not suspended)

2. **Key not set in environment:**
   ```bash
   # Check if set
echo $VULTR_API_KEY

# Should show your key. If empty:
nano server/.env
# Add: VULTR_API_KEY=your_actual_key
   ```

3. **Rate limiting:**
   - Vultr has generous limits but they exist
   - Check response headers: `X-RateLimit-Remaining`
   - Wait 60 seconds if rate limited

---

## 🔧 Development Issues

### Issue: Frontend can't connect to backend

**Error in browser console:**
```
Failed to fetch
TypeError: NetworkError when attempting to fetch resource
```

**Diagnose:**
```bash
# 1. Check if backend is running
curl http://localhost:3001/health

# 2. Check CORS configuration
# In browser dev tools, check Network tab for CORS errors

# 3. Verify VITE_API_URL
cat .env.local | grep VITE_API_URL
# Should be: VITE_API_URL=http://localhost:3001
```

**Solutions:**

1. **Backend not running:**
   ```bash
   cd server
   npm run dev
   ```

2. **CORS error:**
   ```javascript
   // In server/src/index.js, add your frontend origin:
   const allowedOrigins = [
     'http://localhost:5173',
     'http://localhost:5174', // Your port
   ];
   ```

3. **Wrong API URL:**
   ```bash
   # Frontend .env.local
   VITE_API_URL=http://localhost:3001
   ```

---

### Issue: AI responses are slow or timing out

**Symptom:** Chat requests take >10 seconds or return 504

**Diagnose:**
```bash
# Check which AI provider is being used
curl http://localhost:3001/health | jq '.deployment.primaryAI'

# Test Vultr latency
curl -w "@curl-format.txt" -H "Authorization: Bearer $VULTR_API_KEY" \
  https://api.vultrinference.com/v1/models
```

**Solutions:**

1. **Switch to faster model:**
   ```javascript
   // In chat, use llama-3.1-8b instead of llama-3.3-70b
   const result = await vultrChat(messages, { model: 'llama-3.1-8b-instruct' });
   ```

2. **Check fallback is working:**
   - If Vultr is slow, should fallback to Gemini
   - Check logs: `docker compose logs backend | grep "falling back"`

3. **Network issues:**
   ```bash
   # Test latency to Vultr
   ping api.vultrinference.com
   
   # If high latency (>200ms), region may be far
   # Consider using VPN closer to Vultr datacenter
   ```

---

### Issue: "Rate limit exceeded" (429 error)

**Error:**
```json
{ "error": "Too many requests, please try again later" }
```

**Solution:**

1. **Wait 1 minute** - Limit is 30 requests per minute

2. **Check your request frequency:**
   ```javascript
   // Add delay between requests
   await new Promise(r => setTimeout(r, 2000)); // 2 second delay
   ```

3. **For testing, temporarily increase limit:**
   ```javascript
   // server/src/index.js
   app.use('/api', rateLimit({
     windowMs: 60_000,
     max: 100, // Temporary increase for testing
   }));
   ```

---

### Issue: Voice transcription not working

**Symptom:** Speechmatics connects but no transcription appears

**Diagnose:**
```bash
# Check Speechmatics token endpoint
curl http://localhost:3001/api/voice/token \
  -H "Authorization: Bearer $JWT_TOKEN"

# Should return: { "token": "jwt_token_here" }
```

**Solutions:**

1. **Microphone permissions:**
   - Browser must allow microphone access
   - Check for permission prompt
   - Look for 🔴 recording indicator in browser tab

2. **WebSocket connection:**
   ```javascript
   // In browser console, check:
   const ws = new WebSocket('wss://eu2.rt.speechmatics.com/v2');
   ws.onopen = () => console.log('Connected');
   ws.onerror = (e) => console.error('Error:', e);
   ```

3. **API key issues:**
   ```bash
   # Verify Speechmatics key is set
curl -H "Authorization: Bearer $SPEECHMATICS_API_KEY" \
  https://asr.api.speechmatics.com/v2/jobs
   ```

---

## 🐳 Docker Issues

### Issue: "Cannot connect to Docker daemon"

**Error:**
```
permission denied while trying to connect to Docker daemon
```

**Solution:**
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in (or run):
newgrp docker

# Verify
docker ps
```

---

### Issue: Container exits immediately

**Diagnose:**
```bash
# Check logs
docker compose logs backend

# Check exit code
docker compose ps
```

**Common Causes:**

1. **Missing environment variables:**
   ```bash
   # Ensure .env file exists
   ls -la server/.env
   
   # Check if readable
   cat server/.env | head -5
   ```

2. **Port already in use:**
   ```bash
   # Check if port 3001 is occupied
   sudo lsof -i :3001
   
   # Kill process if needed
   kill -9 <PID>
   ```

3. **Database not ready:**
   ```bash
   # Add depends_on in docker-compose.yml
   services:
     backend:
       depends_on:
         - postgres  # If running local DB
   ```

---

### Issue: "Image build failed"

**Error:**
```
failed to solve: rpc error: code = Unknown desc = failed to solve...
```

**Solution:**
```bash
# Clear Docker cache
docker system prune -a

# Rebuild without cache
docker compose build --no-cache

# Or specific service
docker compose build --no-cache backend
```

---

## 🧪 Testing Issues

### Issue: Tests fail with "DATABASE_URL not set"

**Solution:**
```bash
cd server

# Create test environment file
cp .env .env.test

# Edit to use test database
nano .env.test
# Change: DATABASE_URL=...test_db...

# Run tests with env file
export $(cat .env.test | xargs) && npm test
```

---

### Issue: "Test timeout" on AI calls

**Solution:**
```javascript
// In vitest.config.js, increase timeout
export default defineConfig({
  test: {
    testTimeout: 60000, // 60 seconds for AI
  },
});
```

---

## 🔐 Authentication Issues

### Issue: "Invalid token" on every request

**Diagnose:**
```bash
# Check token format
echo $TOKEN | cut -d'.' -f1 | base64 -d 2>/dev/null

# Should show JSON header
```

**Solutions:**

1. **Token expired:**
   - JWTs expire after 7 days
   - Re-login to get fresh token

2. **Wrong JWT_SECRET:**
   ```bash
   # If server restarted with different secret
   # All existing tokens become invalid
   # Solution: Re-login
   ```

3. **Token format:**
   ```bash
   # Must include "Bearer " prefix
   curl -H "Authorization: Bearer $TOKEN" ...
   # NOT: curl -H "Authorization: $TOKEN" ...
   ```

---

### Issue: "User already exists" on registration

**Solution:**
```bash
# For development, delete test users:
cd server
npx prisma studio

# Or via CLI:
npx prisma migrate reset  # WARNING: Deletes all data
```

---

## 📊 Database Issues

### Issue: "Prisma schema drift detected"

**Error:**
```
Drift detected: Your database schema is not in sync with your migration history
```

**Solution:**
```bash
cd server

# Option 1: Reset database (DELETES DATA)
npx prisma migrate reset

# Option 2: Create new migration
npx prisma migrate dev --name fix_drift

# Option 3: Push schema without migration (dev only)
npx prisma db push
```

---

### Issue: "Migration already applied"

**Solution:**
```bash
# Mark migration as resolved
npx prisma migrate resolve --applied 20240101000000_migration_name

# Or if broken:
npx prisma migrate resolve --rolled-back 20240101000000_migration_name
```

---

## 🌐 Network Issues

### Issue: "CORS error" in browser

**Browser console:**
```
Access to fetch at 'http://localhost:3001/api/...' from origin 
'http://localhost:5173' has been blocked by CORS policy
```

**Solution:**
```javascript
// In server/src/index.js, add your frontend origin:
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',  // Your port
  'http://127.0.0.1:5173',
  process.env.FRONTEND_ORIGIN,  // Production URL
];
```

---

### Issue: "SSL certificate error"

**Error:**
```
UNABLE_TO_VERIFY_LEAF_SIGNATURE
```

**Solution (development only):**
```bash
# Disable SSL verification (NOT for production)
export NODE_TLS_REJECT_UNAUTHORIZED=0

# Better: Fix certificate
# For Let's Encrypt certificates, ensure full chain is provided
```

---

## 🎯 Debugging Tips

### Enable Debug Logging

```bash
# Server-side debugging
DEBUG=apexos:* npm run dev

# Or add to .env
LOG_LEVEL=debug
```

### Database Queries

```javascript
// In server/src/index.js
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

### API Request Logging

```javascript
// Log all API requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});
```

---

## 🆘 Getting Help

### Before Asking for Help

1. **Check logs:**
   ```bash
   docker compose logs -f backend
   npm run dev  # Watch console output
   ```

2. **Verify environment:**
   ```bash
   # Health endpoint reveals a lot
   curl http://localhost:3001/health | jq
   ```

3. **Isolate the issue:**
   - Does it work in demo mode? (set `demo-mode` in localStorage)
   - Does it work with curl but not browser?
   - Does it work locally but not in Docker?

### Where to Get Help

| Issue Type | Resource |
|------------|----------|
| Vultr API | https://www.vultr.com/docs/ |
| Prisma | https://www.prisma.io/docs/ |
| Neon | https://neon.tech/docs/ |
| Gemini API | https://ai.google.dev/docs |
| Speechmatics | https://docs.speechmatics.com/ |

---

## 📋 Quick Diagnostic Commands

```bash
# Full system check
curl http://localhost:3001/health | jq

# Test database
npx prisma db pull

# Test Vultr
curl -H "Authorization: Bearer $VULTR_API_KEY" \
  https://api.vultrinference.com/v1/models | jq '.data[0]'

# Test Gemini
curl "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY"

# Check disk space
df -h

# Check memory
free -h

# Check running processes
docker compose ps
pm2 status  # If using PM2
```

---

## ✅ Pre-Demo Checklist

- [ ] `curl /health` returns `healthy: true`
- [ ] Can register new user
- [ ] Can create agents
- [ ] Chat responds within 5 seconds
- [ ] Voice transcription works (if demoing)
- [ ] Rate limits not exceeded
- [ ] All API keys valid
- [ ] Database connected
- [ ] Frontend loads without errors
- [ ] No console errors in browser

---

**Most issues are configuration-related. Double-check your .env files! 🔧**
