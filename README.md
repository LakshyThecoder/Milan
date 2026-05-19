# ⚡ Cortex — The Autonomous AI C-Suite

> **5 AI executives. One platform. Running 24/7 for any business.**

[![Vultr](https://img.shields.io/badge/Deployed%20on-Vultr%20VM-0066cc?style=flat-square&logo=vultr)](https://www.vultr.com)
[![Vultr Inference](https://img.shields.io/badge/AI%20Engine-Vultr%20llama--3.3--70b-00D4AA?style=flat-square)](https://www.vultr.com)
[![Gemini](https://img.shields.io/badge/Synthesis-Gemini%202.5%20Pro-4285F4?style=flat-square&logo=google)](https://ai.google.dev)
[![Speechmatics](https://img.shields.io/badge/Voice-Speechmatics%20RT-FF6B6B?style=flat-square)](https://speechmatics.com)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=flat-square&logo=react)](https://react.dev)

**🏆 AI Agent Olympics @ Milan AI Week 2026 — Hackathon Submission**

---

## 🚀 Try It Now

| | |
|---|---|
| **🎮 Live Demo** | [http://66.42.115.212](http://66.42.115.212) |
| **⚡ One-click demo** | Navigate to `/demo` — no login required |
| **🎙️ Voice onboarding** | Describe your business, watch your C-Suite spin up |

> **Judge shortcut:** Go to `http://66.42.115.212/demo` → voice or type your business → get a full AI C-Suite in 30 seconds.

---

## ✨ What is Cortex?

Cortex gives every startup a **full AI-powered C-Suite** — CEO, CFO, CSO, CMO, and CTO — that strategize, analyze, collaborate, and execute autonomously. Powered by **Vultr Serverless Inference (llama-3.3-70b)** as the primary AI engine.

---

## 🎯 Problem We're Solving

Startups spend **$50K–$200K/year** on consultants and fractional executives. Cortex replaces this with 5 AI executives that:

- ✅ Work 24/7 — never sleep, never quit
- ✅ Cost $99/mo instead of $50K/mo
- ✅ Produce instant strategic analysis, reports, and campaigns
- ✅ Collaborate in a multi-agent War Room
- ✅ Run autonomous agentic workflows (web search → scrape → synthesize → report)

**Real Example:**
> A Milan founder types "AI-powered recruiting tool for SMBs" → Cortex spins up CEO, CFO, CMO, CSO, CTO → competitor teardown, investor memo, and ad campaign ready in 90 seconds.

---

## 🚀 Features

### 🎬 Netflix-Style Agent Selection
- Dark-themed interface inspired by Netflix
- Hover to see agent capabilities
- One-click "Enter" to start collaborating

### 💬 Real-Time AI Chat
- Chat with any AI executive
- Powered by Vultr Serverless Inference (llama-3.3-70b)
- Gemini fallback for synthesis and scraping tasks
- Context-aware responses based on your business

### 📧 Agent Email System
Each agent has their own email address:
- `ceo@cortex.ai` — strategy memos, OKR updates
- `cfo@cortex.ai` — burn rate alerts, fundraising briefs
- `cmo@cortex.ai` — campaign reports, SEO intelligence
- `cso@cortex.ai` — pipeline updates, outreach drafts
- `cto@cortex.ai` — tech audits, architecture decisions

They send you strategic emails, task updates, and insights autonomously.

### ✅ Task Management
- Create tasks for any agent
- Track completion status
- Priority levels (High/Medium/Low)

### 📊 Analytics Dashboard
- Response time metrics
- Tasks completed
- Hours saved
- AI performance stats

### 🎙️ Voice-Enabled Onboarding
- Describe your business via voice
- Speechmatics real-time streaming transcription
- No typing required
- Automatic business profile generation

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + Vite
- **React Router v6** - Navigation
- **Framer Motion** - Smooth animations
- **Lucide React** - Icons

### Backend
- **Node.js** + Express
- **JWT** + bcrypt - Authentication
- **Prisma ORM** - Database management
- **WebSocket** - Real-time updates

### Database
- **Neon PostgreSQL** - Serverless Postgres with branching
- **Prisma ORM** - Type-safe models and migrations

### AI APIs
- **Vultr Serverless Inference** - PRIMARY AI engine with llama-3.3-70b ($200 credits)
- **Google Gemini** - Synthesis, scraping, and fallback ($300 credits)
- **Speechmatics** - Real-time voice transcription ($200 credits)

### Deployment
- **Vultr VM** - Backend API hosting (Ubuntu 22.04, Docker)
- **Vultr Serverless Inference** - Primary LLM inference
- **Neon PostgreSQL** - Serverless database

---

## 📁 Project Structure

```
cortex/
├── 📁 src/                      # React Frontend
│   ├── 📁 pages/
│   │   ├── Landing.jsx          # Play.fast landing
│   │   ├── Login.jsx            # Auth
│   │   ├── Register.jsx         # Signup
│   │   ├── Onboarding.jsx       # Voice onboarding
│   │   ├── AgentSelect.jsx      # Netflix selection
│   │   └── AgentDashboard.jsx   # Agent workspace
│   ├── 📁 components/           # Reusable UI
│   └── App.jsx                  # Router
│
├── 📁 server/                   # Node Backend
│   ├── 📁 src/
│   │   ├── index.js            # Express API
│   │   └── services/
│   │       └── emailService.js # Agent emails
│   └── 📁 prisma/
│       └── schema.prisma       # DB models
│
├── 📄 README.md                 # This file
├── 📄 HACKATHON_SUBMISSION_GUIDE.md  # Submission checklist
└── 📄 package.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn
- Git

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/cortex.git
cd cortex
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd server
npm install
```

### 4. Set Environment Variables

Create `.env.local` in root:
```bash
VITE_GEMINI_API_KEY=your_gemini_key
VITE_SPEECHMATICS_API_KEY=your_speechmatics_key
VITE_FEATHERLESS_API_KEY=your_featherless_key
VITE_API_URL=http://localhost:3001
```

Create `server/.env`:
```bash
GEMINI_API_KEY=your_gemini_key
SPEECHMATICS_API_KEY=your_speechmatics_key
FEATHERLESS_API_KEY=your_featherless_key
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_jwt_secret
PORT=3001
```

### 5. Start Development

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
npm run dev
```

### 6. Open Browser
Navigate to `http://localhost:5174`

---

## 📊 API Endpoints

### Authentication
```http
POST   /api/auth/register    # Register new user
POST   /api/auth/login       # Login user
GET    /api/auth/me          # Get current user
```

### Agents
```http
POST   /api/agents/create    # Create AI agents
GET    /api/agents           # List user agents
POST   /api/agents/:id/chat # Chat with agent
```

### Tasks & Inbox
```http
GET    /api/tasks            # List tasks
POST   /api/tasks            # Create task
PATCH  /api/tasks/:id        # Update task status
GET    /api/messages         # Get inbox messages
POST   /api/messages         # Send email
```

### AI
```http
POST   /api/ai/generate      # Generate AI content
POST   /api/analyze-business # Business analysis
GET    /health              # Health check
```

---

## 🏆 Hackathon Awards Eligibility

### Vultr Award ($5,000)
- ✅ Backend deployed on Vultr VM (Ubuntu 22.04, Docker)
- ✅ Vultr Serverless Inference as PRIMARY AI engine
- ✅ Multi-step agentic tool-calling via `vultrAgent()`
- ✅ Model routing: llama-3.1-8b (fast), llama-3.1-70b (balanced), llama-3.3-70b (reasoning)

### Google Gemini Award ($5,000)
- ✅ Gemini for synthesis and web scraping tasks
- ✅ Fallback when Vultr unavailable (`smartInfer()`)
- ✅ Advanced reasoning and strategic analysis

### Speechmatics Award ($2,500)
- ✅ Real-time streaming speech-to-text
- ✅ Voice-first onboarding experience
- ✅ Speaker diarization support

### Enterprise Utility Track ($2,000)
- ✅ Solves real business friction ($50K+ consultant replacement)
- ✅ Multi-agent collaboration (CEO/CFO/CSO/CMO/CTO)
- ✅ Live demo with restaurant use case

---

## 🎯 Judging Criteria

| Criteria | Implementation | Evidence |
|----------|---------------|----------|
| 🧠 Intelligent Reasoning | Vultr llama-3.3-70b + Gemini synthesis | `server/src/lib/vultr.js` |
| 🔄 Agentic Workflows | Multi-step tool-calling with Vultr | `WorkflowRunner.jsx`, `server/src/lib/vultr.js:vultrAgent()` |
| 🌍 Enterprise Utility | Replace $50K+ consultants | Restaurant demo use case |
| 🤝 Collaborative Systems | 5 C-Suite agents working together | Netflix selection interface |
| 🧩 Multimodal | Voice input via Speechmatics real-time STT | `Onboarding.jsx` voice recording |
| ☁️ Vultr Integration | VM + Serverless Inference as PRIMARY AI | `docker-compose.yml`, `server/src/lib/vultr.js` |

---

## 📱 Screenshots

### Landing Page
![Landing](screenshots/landing.png)

### Netflix-Style Agent Selection
![Agent Select](screenshots/agent-select.png)

### Agent Dashboard
![Dashboard](screenshots/dashboard.png)

---

## 🔗 Links

- **Live Demo:** [http://66.42.115.212](http://66.42.115.212)
- **One-click Demo:** [http://66.42.115.212/demo](http://66.42.115.212/demo)
- **API Health:** [http://66.42.115.212/health](http://66.42.115.212/health)

---

## 👤 Author

Built for the **AI Agent Olympics @ Milan AI Week 2026**  
Powered by Vultr · Gemini · Speechmatics · Neon

---

## 🙏 Acknowledgments

- **Vultr** - $200 cloud credits + Vultr Serverless Inference (PRIMARY AI engine)
- **Google** - $300 Gemini API credits (synthesis & scraping)
- **Speechmatics** - $200 voice API credits (real-time STT)
- **Neon** - Serverless PostgreSQL with branching

---

## 📄 License

MIT License - Feel free to use this code!

---

**⭐ Star this repo if you like the project!**

**🚀 Built with passion for the AI Agent Olympics!**
