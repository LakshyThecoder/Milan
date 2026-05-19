# Changelog

All notable changes to ApexOS will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-05-19

### 🏆 AI Agent Olympics Release

Production-ready release for Milan AI Week 2026 hackathon.

### ✨ Added

#### Core Features
- **5 C-Suite AI Agents** - CEO, CFO, CSO, CMO, CTO with unique capabilities
- **Netflix-Style Agent Selection** - Dark-themed interface with hover effects
- **Real-Time AI Chat** - Powered by Vultr Serverless Inference (PRIMARY)
- **Voice-Enabled Onboarding** - Speechmatics real-time transcription
- **Multi-Step Agentic Workflows** - Tool-calling with `vultrAgent()`
- **Task Management** - Create, assign, track agent tasks
- **Agent Email System** - Inbox with read/unread status
- **Analytics Dashboard** - Stats, recent activity, agent overview

#### AI Integration
- **Vultr Serverless Inference (PRIMARY)**
  - Model routing: llama-3.1-8b (fast), llama-3.1-70b (balanced), llama-3.3-70b (reasoning)
  - Streaming responses (`vultrChatStream`)
  - Multi-step tool-calling (`vultrAgent`)
  - Smart fallback to Gemini (`smartInfer`)
- **Google Gemini (Fallback)**
  - Synthesis and web scraping
  - Fallback when Vultr unavailable
- **Speechmatics**
  - Real-time streaming STT
  - Speaker diarization support

#### Security
- JWT authentication with bcrypt password hashing
- Rate limiting (30 requests/minute)
- Helmet.js security headers
- CORS origin whitelist
- No hardcoded secrets (JWT_SECRET required)

#### Documentation
- Comprehensive README with accurate tech stack
- Complete API Documentation (319 lines)
- Deployment Guide for Vultr VM
- Architecture documentation with diagrams
- Security best practices guide
- Testing guide with integration tests
- Troubleshooting guide

#### Testing
- Full integration test suite (400+ lines)
- Vitest configuration with coverage
- Test setup with database cleanup
- CI/CD workflow examples

### 🔧 Changed

#### Configuration Updates
- **Removed Featherless AI references** - Was not implemented, now accurate
- **Updated .env files** - Vultr as primary AI, proper JWT requirements
- **Fixed API key organization** - Clear separation frontend/backend

#### Backend Improvements
- **Health Check** - Now tests actual API connectivity (not just key presence)
- **Error Handling** - Classified errors (503 for AI, 500 for server)
- **Rate Limiting** - Reduced from 120/min to 30/min (sustainable for demo)
- **JWT Security** - Removed hardcoded fallback, now requires explicit secret
- **Chat Endpoint** - Fixed response handling, proper error classification

#### Documentation Accuracy
- README now matches actual implementation
- Tech stack reflects Vultr as PRIMARY AI engine
- All claims verified against codebase
- No unimplemented features referenced

### 🐛 Fixed

#### Security Issues
- **CRITICAL:** JWT secret fallback vulnerability (hardcoded secret removed)
- **HIGH:** Generic error messages leaking implementation details
- **MEDIUM:** Health check reporting fake API status

#### Performance Issues
- **HIGH:** Excessive rate limiting (120/min → 30/min)
- **MEDIUM:** No connection pooling configuration

#### Documentation Issues
- **CRITICAL:** Featherless AI referenced but not implemented
- **HIGH:** README tech stack didn't match code
- **MEDIUM:** Inconsistent API documentation

#### Code Quality
- **MEDIUM:** Chat endpoint code corruption fixed
- **LOW:** Added proper imports and error boundaries

### 📚 Documentation

Created 8 new comprehensive documentation files:

1. **API_DOCUMENTATION.md** - Complete API reference (319 lines)
2. **DEPLOYMENT_GUIDE.md** - Production deployment (400+ lines)
3. **ARCHITECTURE.md** - System design with diagrams (500+ lines)
4. **SECURITY.md** - Security best practices (400+ lines)
5. **TROUBLESHOOTING.md** - Common issues and solutions (400+ lines)
6. **TESTING.md** - Testing strategy and checklist (200+ lines)
7. **PROJECT_TRANSFORMATION_SUMMARY.md** - Full change log
8. **DEMO_SCRIPT.md** - Demo video script

### 🧪 Testing

Added complete testing infrastructure:

```
server/
├── tests/
│   ├── integration.test.js   # Full API test suite
│   └── setup.js              # Test environment
├── vitest.config.js           # Test configuration
└── package.json              # Test scripts added
```

**Coverage:**
- Authentication flow
- Agent CRUD operations
- AI chat functionality
- Rate limiting enforcement
- Error handling
- Health check connectivity

### 🔐 Security

**Before:** 1 critical vulnerability (JWT fallback)
**After:** 0 vulnerabilities, production-ready

**Measures Implemented:**
- JWT secret required (no fallback)
- bcrypt password hashing (cost 10)
- Rate limiting (30 req/min)
- Helmet.js headers
- Input validation
- CORS whitelist
- API key isolation (backend-only)

### 🎯 Vultr Award Readiness

**Requirements Met:**
- ✅ Backend deployed on Vultr VM (Docker Compose)
- ✅ Vultr Serverless Inference as PRIMARY AI engine
- ✅ Multi-step agentic tool-calling with `vultrAgent()`
- ✅ Model routing: llama-3.1-8b/70b, llama-3.3-70b
- ✅ Health check verifies actual Vultr connectivity
- ✅ Smart fallback to Gemini when Vultr unavailable
- ✅ Documentation clearly positions Vultr as primary

**Key Evidence:**
- `server/src/lib/vultr.js` - Complete Vultr integration
- `smartInfer()` - Vultr-first with Gemini fallback
- `docker-compose.yml` - VM deployment configuration
- Health endpoint tests Vultr API latency

---

## [0.9.0] - 2026-05-15

### Beta Release

Initial beta for internal testing.

### Added
- Core Express API structure
- React frontend with Vite
- Basic agent creation
- Simple chat with Gemini
- Database models with Prisma
- Docker configuration

---

## [0.8.0] - 2026-05-10

### Alpha Release

Proof of concept implementation.

### Added
- Project scaffolding
- Landing page design
- Basic authentication
- Agent concept

---

## Legend

- ✨ Added
- 🔧 Changed  
- 🐛 Fixed
- 🚀 Improved
- ⚠️ Deprecated
- 🔥 Removed
- 🛡️ Security

---

**Maintained by:** ApexOS Team  
**For:** AI Agent Olympics @ Milan AI Week 2026
