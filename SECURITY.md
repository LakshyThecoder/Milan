# ApexOS Security Guide

> Security best practices and implementation details

---

## 🔐 Security Overview

ApexOS implements defense-in-depth security across all layers:

```
┌─────────────────────────────────────────┐
│           PRESENTATION LAYER            │
│  • HTTPS (TLS 1.3)                      │
│  • Content Security Policy              │
│  • XSS Protection                       │
└─────────────────────────────────────────┘
                   │
┌─────────────────────────────────────────┐
│           APPLICATION LAYER             │
│  • JWT Authentication                   │
│  • Rate Limiting (30 req/min)           │
│  • Input Validation                     │
│  • CORS Whitelist                       │
└─────────────────────────────────────────┘
                   │
┌─────────────────────────────────────────┐
│           DATA LAYER                    │
│  • Password Hashing (bcrypt)            │
│  • SQL Injection Protection (Prisma)    │
│  • Database Encryption (Neon)           │
└─────────────────────────────────────────┘
                   │
┌─────────────────────────────────────────┐
│           INFRASTRUCTURE                │
│  • Environment Variables                │
│  • No Hardcoded Secrets                 │
│  • Firewall (UFW)                       │
│  • Fail2Ban                             │
└─────────────────────────────────────────┘
```

---

## 🛡️ Security Measures

### 1. Authentication & Authorization

#### JWT Implementation

```javascript
// Token Generation
const JWT_SECRET = process.env.JWT_SECRET; // No fallback!
const token = jwt.sign(
  { userId: user.id, email: user.email },
  JWT_SECRET,
  { expiresIn: '7d', issuer: 'apexos' }
);

// Token Verification
const decoded = jwt.verify(token, JWT_SECRET, {
  issuer: 'apexos',
  maxAge: '7d'
});
```

**Security Features:**
- ✅ Strong secret (32+ chars, base64)
- ✅ 7-day expiration
- ✅ Issuer validation
- ✅ No sensitive data in payload

#### Password Security

```javascript
// Hashing
const hashedPassword = await bcrypt.hash(password, 10);
// Cost factor 10 = ~100ms to hash

// Verification
const valid = await bcrypt.compare(password, hashedPassword);
```

**Requirements:**
- Minimum 8 characters
- bcrypt cost factor 10
- Never logged or returned

### 2. API Security

#### Rate Limiting

```javascript
app.use('/api', rateLimit({
  windowMs: 60_000,    // 1 minute
  max: 30,             // 30 requests
  message: { error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for health checks
  skip: (req) => req.path === '/health'
}));
```

**Protection Against:**
- Brute force attacks
- DDoS attempts
- API abuse
- Resource exhaustion

#### CORS Configuration

```javascript
const allowedOrigins = [
  process.env.FRONTEND_ORIGIN,
  'http://localhost:5173',  // Dev only
  'http://localhost:5174',
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return cb(null, true);
    }
    cb(new Error(`CORS: ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

#### Helmet.js Security Headers

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.vultrinference.com"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

**Headers Set:**
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security` (HSTS)
- `Content-Security-Policy`

### 3. Data Protection

#### API Key Security

```javascript
// ❌ NEVER DO THIS
const API_KEY = 'sk-1234567890abcdef';  // Hardcoded!

// ✅ CORRECT
const API_KEY = process.env.VULTR_API_KEY;

// ✅ Backend-only access
// Frontend never sees API keys
// All AI calls go through backend
```

**Key Storage:**
- Backend `.env` only
- Never commit to git (in `.gitignore`)
- Rotate regularly
- Use different keys for dev/prod

#### Database Security

```prisma
// Connection string format
DATABASE_URL=postgresql://user:password@host.neon.tech/db?sslmode=require

// Neon provides:
// ✅ SSL/TLS encryption
// ✅ Connection pooling
// ✅ Row-level security (optional)
// ✅ Automatic backups
```

**Prisma Security:**
- Automatic query parameterization (prevents SQL injection)
- Connection pooling
- Prepared statements

### 4. Input Validation

#### Request Validation

```javascript
// Auth registration
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  
  // Validation
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be 8+ characters' });
  }
  
  if (!email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  
  // Check existing user
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  
  // ... proceed
});
```

#### Output Sanitization

```javascript
// Never return sensitive data
res.json({
  id: user.id,
  email: user.email,
  name: user.name,
  // ❌ NEVER: password: user.password
  // ❌ NEVER: apiKeys: user.keys
});
```

### 5. Error Handling Security

```javascript
// Production error (safe)
res.status(500).json({
  error: 'Internal server error',
  // No stack traces, no sensitive info
});

// Development error (detailed)
if (process.env.NODE_ENV === 'development') {
  res.status(500).json({
    error: 'Internal server error',
    details: error.message,
    stack: error.stack
  });
}
```

---

## 🚨 Security Checklist

### Pre-Deployment

- [ ] JWT_SECRET is strong (32+ chars, random)
- [ ] All API keys in `.env` only
- [ ] No console.log of sensitive data
- [ ] Helmet.js enabled
- [ ] Rate limiting configured
- [ ] CORS properly restricted
- [ ] HTTPS enabled (Let's Encrypt)
- [ ] Database uses SSL
- [ ] Input validation on all endpoints
- [ ] Error messages don't leak info

### Runtime

- [ ] Health endpoint doesn't expose keys
- [ ] Failed login attempts logged
- [ ] Unusual traffic patterns monitored
- [ ] Backups encrypted
- [ ] Logs don't contain passwords/tokens

### Incident Response

1. **Suspected Breach:**
   - Rotate all API keys immediately
   - Check access logs
   - Review database access
   - Notify users if data exposed

2. **Rate Limit Hit:**
   - Check if legitimate traffic or attack
   - Adjust limits if needed
   - Consider IP blocking if malicious

---

## 🔍 Security Testing

### Manual Tests

```bash
# 1. Test JWT without secret
# Should fail to start server
unset JWT_SECRET
npm start
# Expected: "FATAL: JWT_SECRET environment variable is required"

# 2. Test SQL injection
# Should be blocked by Prisma
curl -X POST /api/agents/create \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"businessDescription": "'; DROP TABLE users; --"}'
# Expected: Normal processing (injection prevented)

# 3. Test CORS
# Should be blocked
curl -H "Origin: https://evil.com" /api/agents
# Expected: CORS error

# 4. Test rate limiting
# Should get 429 after 30 requests
for i in {1..35}; do curl /api/agents -H "Authorization: Bearer $TOKEN"; done
# Expected: Last 5 return 429
```

### Automated Security Scanning

```bash
# Install nmap for port scanning
sudo apt install nmap

# Scan open ports
nmap -p 22,80,443,3001 your-server.com

# Should only show:
# - 22 (SSH)
# - 80 (HTTP, redirects to HTTPS)
# - 443 (HTTPS)
# - 3001 (API, should be firewalled from public)
```

---

## 📋 Security Best Practices

### For Developers

1. **Never commit secrets**
   ```bash
   # Add to .gitignore
   .env
   .env.local
   *.pem
   *.key
   ```

2. **Use strong passwords**
   ```bash
   # Generate secure JWT secret
   openssl rand -base64 32
   
   # Generate secure password
   openssl rand -base64 24
   ```

3. **Validate all inputs**
   - Type checking
   - Length limits
   - Format validation (email, URL)
   - Sanitization

4. **Log security events**
   ```javascript
   console.log(`[SECURITY] Failed login attempt: ${email} from ${ip}`);
   console.log(`[SECURITY] Rate limit exceeded: ${ip}`);
   ```

### For DevOps

1. **Firewall configuration**
   ```bash
   sudo ufw default deny incoming
   sudo ufw allow 22/tcp   # SSH
   sudo ufw allow 80/tcp   # HTTP
   sudo ufw allow 443/tcp  # HTTPS
   sudo ufw enable
   ```

2. **Fail2Ban setup**
   ```bash
   sudo apt install fail2ban
   # Blocks IPs with repeated failed auth
   ```

3. **Regular updates**
   ```bash
   sudo apt update && sudo apt upgrade -y
   docker pull node:20-alpine  # Update base images
   ```

4. **Backup security**
   ```bash
   # Encrypt backups
   gpg --symmetric --cipher-algo AES256 backup.sql
   
   # Secure offsite storage
   rsync -avz --delete backup.sql.gpg secure-server:/backups/
   ```

---

## 🎯 Hackathon Security Notes

### Demo Environment

- Use separate API keys for demo
- Limited-scope database user
- Demo mode disables destructive ops
- No production data in demo

### Judging Considerations

**What Judges Will Check:**
1. ✅ No hardcoded secrets in code
2. ✅ Proper JWT implementation
3. ✅ Rate limiting present
4. ✅ Input validation
5. ✅ HTTPS enforcement

**Show During Demo:**
```bash
# Show .env.example (not .env)
cat server/.env.example

# Show JWT secret requirement
grep -A 5 "JWT_SECRET" server/src/index.js

# Show rate limiting
grep -A 5 "rateLimit" server/src/index.js

# Show helmet usage
grep "helmet" server/src/index.js
```

---

## 📚 OWASP Top 10 Coverage

| Risk | ApexOS Protection |
|------|-------------------|
| Broken Access Control | JWT auth, role checks, resource ownership |
| Cryptographic Failures | bcrypt, HTTPS, JWT secrets |
| Injection | Prisma ORM (parameterized queries) |
| Insecure Design | Rate limiting, input validation |
| Security Misconfiguration | Helmet.js, env vars, minimal exposure |
| Vulnerable Components | npm audit, Dependabot |
| Auth Failures | bcrypt, JWT expiration, secure headers |
| Data Integrity Failures | HTTPS, request signing (future) |
| Logging Failures | Security event logging |
| SSRF | URL validation on external requests |

---

## 🔗 Related Documentation

- [Architecture](ARCHITECTURE.md) - System design
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production setup
- [Testing Guide](TESTING.md) - Security testing

---

**Security is not a feature. It's a foundation. 🔐**

**Built with security-first principles for the AI Agent Olympics.**
