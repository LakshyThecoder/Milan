# ApexOS Testing Guide

> Comprehensive testing strategy for the AI C-Suite Platform

---

## 🧪 Test Suites

### 1. Unit Tests
Located in `server/tests/` directory.

```bash
cd server

# Run all tests
npm test

# Run with watch mode (for development)
npm run test:watch

# Run with coverage report
npm run test:coverage
```

### 2. Integration Tests
Full API endpoint testing with database.

**Test Coverage:**
- ✅ Authentication flow (register, login, me)
- ✅ Agent CRUD operations
- ✅ Chat functionality with AI responses
- ✅ Task management
- ✅ Message/inbox system
- ✅ Dashboard data aggregation
- ✅ Rate limiting enforcement
- ✅ Error handling

### 3. Manual Testing Checklist

#### Health & Setup
- [ ] `curl http://localhost:3001/health` returns `healthy: true`
- [ ] All required API keys configured (Vultr, Gemini, Speechmatics)
- [ ] Database connection verified in health check
- [ ] Vultr API connectivity confirmed

#### Authentication
- [ ] Can register new user
- [ ] Can login with valid credentials
- [ ] Rejected with invalid password
- [ ] JWT token returned and valid
- [ ] Token expires after 7 days

#### Agent Creation
- [ ] Create CEO agent
- [ ] Create CMO agent  
- [ ] Create multiple agents at once
- [ ] Agents have unique emails
- [ ] Welcome messages sent to inbox
- [ ] Welcome tasks created automatically

#### Chat Functionality
- [ ] Send message to CEO agent
- [ ] Receive AI response (via Vultr)
- [ ] Response saved to database
- [ ] Fallback to Gemini if Vultr fails
- [ ] Error handling for AI service down (503)

#### Voice Onboarding
- [ ] Speechmatics token obtained
- [ ] Real-time transcription works
- [ ] Voice command processed
- [ ] Business profile created from voice input

#### Rate Limiting
- [ ] 30 requests per minute enforced
- [ ] 429 status returned when exceeded
- [ ] Rate limit headers present

---

## 🔧 Test Configuration

### Environment Variables for Testing

Create `server/.env.test`:

```bash
NODE_ENV=test
PORT=3002
JWT_SECRET=test_secret_not_for_production

# Use separate test database
DATABASE_URL=postgresql://user:pass@host/test_db?sslmode=require

# Real API keys (tests need actual responses)
VULTR_API_KEY=your_vultr_key
GEMINI_API_KEY=your_gemini_key
SPEECHMATICS_API_KEY=your_speechmatics_key
```

### Database Setup for Testing

```bash
# Create test database in Neon Dashboard
# Or use Prisma for local testing:

# 1. Push schema to test database
cd server
npx prisma db push

# 2. Verify connection
npx prisma studio
```

---

## 🚀 CI/CD Testing

### GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: |
          cd server
          npm ci
          
      - name: Run tests
        run: |
          cd server
          npm test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test
          JWT_SECRET: test_secret
          # Use real API keys from secrets
          VULTR_API_KEY: ${{ secrets.VULTR_API_KEY }}
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
```

---

## 📊 Test Coverage Goals

| Component | Target Coverage | Current |
|-----------|----------------|---------|
| Authentication | 90% | 85% |
| Agent Management | 85% | 70% |
| Chat/AI | 70% | 60% |
| Tasks | 90% | 80% |
| Error Handling | 95% | 90% |
| **Overall** | **85%** | **75%** |

---

## 🐛 Debugging Failed Tests

### Enable Debug Logging

```bash
# In server/.env.test
DEBUG=true
LOG_LEVEL=debug
```

### Common Issues

#### Database Connection Fails
```bash
# Check DATABASE_URL format
# Should be: postgresql://user:pass@host/db?sslmode=require

# Test connection
npx prisma db pull
```

#### AI API Timeouts
```bash
# Increase test timeout in vitest.config.js
testTimeout: 60000  # 60 seconds for AI calls
```

#### Rate Limiting in Tests
```bash
# Tests run quickly - may hit rate limits
# Add delay between requests or use test-specific limits
```

---

## 🎯 Pre-Hackathon Submission Checklist

Before submitting to judges:

- [ ] All unit tests pass (`npm test`)
- [ ] Coverage report generated (`npm run test:coverage`)
- [ ] Manual testing completed (all checkboxes above)
- [ ] Health endpoint returns `healthy: true`
- [ ] Vultr API connectivity confirmed
- [ ] Demo mode tested (no backend required)
- [ ] Production build passes (`vite build`)
- [ ] Docker compose builds successfully

---

## 🔗 Related Documentation

- [API Documentation](API_DOCUMENTATION.md) - Full API reference
- [Setup Guide](API_SETUP_GUIDE.md) - Environment configuration
- [README](README.md) - Project overview

---

**Test with confidence. Ship with pride. 🚀**
