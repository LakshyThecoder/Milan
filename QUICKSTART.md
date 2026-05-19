# ApexOS Quick Start Guide

> Get up and running in 5 minutes

---

## 🚀 Prerequisites

- Node.js 20+ ([Download](https://nodejs.org/))
- Git ([Download](https://git-scm.com/))
- API keys (see below)

---

## ⚡ 5-Minute Setup

### 1. Clone & Install (1 min)

```bash
git clone https://github.com/yourusername/apexos.git
cd apexos

# Install frontend
npm install

# Install backend
cd server && npm install && cd ..
```

### 2. Configure Environment (2 min)

```bash
# Copy environment templates
cp .env.example .env.local
cp server/.env.example server/.env

# Edit files and add your API keys
# You need:
# - Vultr API Key (REQUIRED - PRIMARY AI)
# - Gemini API Key (synthesis & fallback)
# - Speechmatics API Key (voice)
# - Neon Database URL
# - JWT Secret (generate with: openssl rand -base64 32)
```

**Get API Keys:**
- **Vultr:** https://my.vultr.com/ → AI → Serverless Inference ($200 credits)
- **Gemini:** https://aistudio.google.com/app/apikey ($300 credits)
- **Speechmatics:** https://app.speechmatics.com/ ($200 credits)
- **Neon:** https://neon.tech/ (Free tier)

### 3. Start Development (2 min)

```bash
# Terminal 1: Backend API
cd server
npm run dev
# Should show: "⚡ ApexOS running on http://localhost:3001"

# Terminal 2: Frontend (new terminal)
npm run dev
# Should show: "VITE v5.x ready in http://localhost:5173"
```

### 4. Verify Setup

```bash
# Test health endpoint
curl http://localhost:3001/health

# Should return:
{
  "status": "ok",
  "healthy": true,
  "checks": {
    "database": { "status": "ok" },
    "vultr": { "status": "ok" },
    "gemini": { "status": "ok" }
  }
}
```

### 5. Open Browser

Navigate to: `http://localhost:5173`

**That's it!** Start building with your AI C-Suite. 🤖

---

## 🐳 Docker Quick Start

Even faster - no Node.js installation needed:

```bash
# 1. Configure environment
cp .env.example .env.local
cp server/.env.example server/.env
# Edit server/.env with your API keys

# 2. Deploy with Docker
docker compose up -d

# 3. Done!
# Frontend: http://localhost
# Backend: http://localhost:3001
```

---

## 🎯 First Steps

### 1. Register Account

1. Click "Get Started" on landing page
2. Fill in:
   - Name: Your Name
   - Email: your@email.com
   - Company: Your Business
   - Password: (8+ characters)
3. Click "Create Account"

### 2. Voice Onboarding

1. Click "Start Voice Onboarding"
2. Allow microphone access
3. Say: "I run an Italian restaurant in Milan and need to increase reservations"
4. Watch real-time transcription
5. Click "Continue"

### 3. Select AI Agents

1. See Netflix-style selection interface
2. Hover to see agent capabilities:
   - CEO: Strategy & Vision
   - CMO: Marketing & Growth
   - CFO: Finance & Metrics
   - CSO: Sales & Revenue
   - CTO: Tech & Architecture
3. Click agents you want (suggest: CEO + CMO)
4. Click "Launch My C-Suite"

### 4. Chat with AI

1. Click "Enter" on CEO agent
2. Type: "What's my strategy for Q3?"
3. Wait 2-4 seconds for AI response
4. See response powered by Vultr llama-3.3-70b

### 5. Create Task

1. Click "Tasks" in sidebar
2. Click "New Task"
3. Select: CMO agent
4. Title: "Create marketing calendar"
5. Description: "Generate 30-day content plan"
6. Click "Create"

---

## 📚 Next Steps

### Learn More

- [API Documentation](API_DOCUMENTATION.md) - Complete API reference
- [Architecture](ARCHITECTURE.md) - System design
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production setup
- [Testing](TESTING.md) - Run tests
- [Troubleshooting](TROUBLESHOOTING.md) - Common issues

### Customize

```bash
# Add new agent capabilities
# Edit: server/src/lib/vultr.js

# Customize UI theme
# Edit: src/index.css

# Add new API routes
# Edit: server/src/routes/
```

---

## 🆘 Common Issues

### "JWT_SECRET is required"

```bash
# Generate secret
cd server
openssl rand -base64 32

# Add to .env
nano .env
# Add: JWT_SECRET=your_generated_secret
```

### "Database connection failed"

```bash
# Check Neon database is active
# Visit: https://console.neon.tech/
# Click "Start Compute" if suspended
```

### "Vultr API error"

```bash
# Test Vultr key
curl -H "Authorization: Bearer $VULTR_API_KEY" \
  https://api.vultrinference.com/v1/models

# Should return list of models
```

**More help:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 🎥 Demo Mode (No APIs Required)

If you don't have API keys yet, use demo mode:

```javascript
// In browser console (F12)
localStorage.setItem('demo-mode', 'true');

// Refresh page
// All AI responses will be instant demo responses
```

---

## 🎯 Hackathon Context

**Submission:** AI Agent Olympics @ Milan AI Week 2026  
**Deadline:** May 20, 2026  
**Awards:** Vultr ($5K), Gemini ($5K), Speechmatics ($2.5K), Enterprise ($2K)

**This project demonstrates:**
- Vultr Serverless Inference as PRIMARY AI engine
- Multi-step agentic tool-calling
- 5 C-Suite AI agents collaborating
- Real-time voice transcription
- Production-ready architecture

---

**Happy building! 🚀**

*Questions? Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)*
