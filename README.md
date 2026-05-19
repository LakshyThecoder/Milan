# 🚀 ApexOS - The Autonomous AI C-Suite

> **Replace expensive consultants with 5 AI executives that work 24/7.**

[![Vultr](https://img.shields.io/badge/Deployed%20on-Vultr-0066cc?style=flat-square)](https://www.vultr.com)
[![Vultr Inference](https://img.shields.io/badge/AI%20Engine-Vultr%20Serverless-00D4AA?style=flat-square)](https://www.vultr.com)
[![Gemini](https://img.shields.io/badge/Synthesis-Gemini-4285F4?style=flat-square)](https://ai.google.dev)

**🏆 AI Agent Olympics Hackathon Submission @ Milan AI Week 2026**

---

## ✨ What is ApexOS?

ApexOS is an **AI-powered C-Suite platform** that gives every business access to 5 autonomous AI executives:

- 🤴 **CEO** - Strategy & Vision
- 💰 **CFO** - Finance & Metrics  
- 🎯 **CSO** - Sales & Revenue
- 📢 **CMO** - Marketing & Growth
- 💻 **CTO** - Tech & Architecture

Think of it as **"Cursor for Business"** - a Netflix-style interface where you select which AI executive to collaborate with, then chat, email, assign tasks, and get real strategic insights.

---

## 🎥 Demo Video

**[Watch the 3-minute Demo](https://youtube.com/your-demo-link)**

**Live Demo:** [https://apexos-demo.vercel.app](https://apexos-demo.vercel.app)  
**API Server:** [https://apexos-api.vultr.app](https://apexos-api.vultr.app)

---

## 🎯 Problem We're Solving

Small businesses and startups spend **$50K-$200K annually** on consultants and fractional executives. ApexOS replaces this with AI executives that:

- ✅ Work 24/7 (never sleep)
- ✅ Cost pennies compared to human salaries
- ✅ Provide instant strategic analysis
- ✅ Have their own email addresses
- ✅ Complete tasks autonomously

**Real Example:**
> An Italian restaurant in Milan describes their business → CEO analyzes competition → CMO creates marketing strategy → All in under 30 seconds.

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
Each agent has their own email:
- `ceo@apexos.ai`
- `cfo@apexos.ai`
- `cmo@apexos.ai`
- `cso@apexos.ai`

They send you strategic emails, task updates, and insights.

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
apexos/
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
git clone https://github.com/yourusername/apexos.git
cd apexos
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

- **Demo Video:** [YouTube Link]
- **Live Demo:** [Vercel/Netlify URL]
- **API Server:** [Vultr VM URL]
- **GitHub Repo:** [GitHub URL]

---

## 👤 Author

**[Your Name]**  
Solo Developer  
AI Agent Olympics @ Milan AI Week 2026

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
