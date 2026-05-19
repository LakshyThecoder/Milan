# ApexOS System Architecture

> Technical architecture and design decisions for the AI C-Suite Platform

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   React 18   │  │  React Router│  │ Framer Motion│  │  Zustand     │   │
│  │   + Vite     │  │      v6      │  │   (Animations)│  │   (State)    │   │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTP/WebSocket
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API GATEWAY (Nginx)                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  • Rate Limiting (30 req/min)                                       │   │
│  │  • SSL Termination                                                  │   │
│  │  • Static Asset Caching                                             │   │
│  │  • Load Balancing (future)                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BACKEND LAYER (Node.js + Express)                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐     │
│  │                      MIDDLEWARE STACK                                │     │
│  ├─────────────────────────────────────────────────────────────────────┤     │
│  │  Helmet.js (Security Headers) → CORS → Rate Limit → Auth → Body   │     │
│  └─────────────────────────────────────────────────────────────────────┘     │
│                                                                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │   Auth      │ │   Agents    │ │   Tasks     │ │  Messages   │            │
│  │   Routes    │ │   Routes    │ │   Routes    │ │   Routes    │            │
│  ├─────────────┤ ├─────────────┤ ├─────────────┤ ├─────────────┤            │
│  │ /api/auth/* │ │ /api/agents/*│ │ /api/tasks/*│ │/api/messages│           │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘            │
│                                                                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │   Audit     │ │  Workflow   │ │   Content   │ │  Analytics  │            │
│  │   Routes    │ │   Routes    │ │   Routes    │ │   Routes    │            │
│  ├─────────────┤ ├─────────────┤ ├─────────────┤ ├─────────────┤            │
│  │ /api/audit/*│ │/api/workflow│ │/api/content*│ │/api/analytics            │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘            │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     AI SERVICE LAYER                                 │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │   ┌─────────────────────┐         ┌─────────────────────┐          │   │
│  │   │  VULTR (PRIMARY)    │         │  GEMINI (Fallback)  │          │   │
│  │   ├─────────────────────┤         ├─────────────────────┤          │   │
│  │   │ • llama-3.3-70b     │         │ • gemini-2.0-flash  │          │   │
│  │   │ • llama-3.1-70b     │◄────────│ • gemini-2.5-pro    │          │   │
│  │   │ • llama-3.1-8b      │         │                     │          │   │
│  │   │ • codellama-34b     │         │                     │          │   │
│  │   └─────────────────────┘         └─────────────────────┘          │   │
│  │           │                                              │          │   │
│  │           │     ┌─────────────────────────────────────┐     │          │   │
│  │           └────►│      smartInfer() Logic           │◄────┘          │   │
│  │                 │  1. Try Vultr first                 │                │   │
│  │                 │  2. Fallback to Gemini on failure   │                │   │
│  │                 │  3. Log provider used               │                │   │
│  │                 └─────────────────────────────────────┘                │   │
│  │                                                                       │   │
│  │   ┌─────────────────────┐                                           │   │
│  │   │ vultrAgent()        │  Multi-step tool-calling loop             │   │
│  │   │ • System prompt     │  • Executes tools                         │   │
│  │   │ • User message      │  • Handles responses                      │   │
│  │   │ • Tool definitions  │  • Max 5 iterations                       │   │
│  │   └─────────────────────┘                                           │   │
│  │                                                                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    DATA LAYER (Prisma ORM)                         │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │   │
│  │   │  User   │  │  Agent  │  │  Task   │  │ Message │  │  Audit  │    │   │
│  │   └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘    │   │
│  │        │            │            │            │            │        │   │
│  │        └────────────┴────────────┴────────────┘            │        │   │
│  │                          │                                  │        │   │
│  │                          ▼                                  │        │   │
│  │              ┌───────────────────────┐                     │        │   │
│  │              │   Neon PostgreSQL   │                     │        │   │
│  │              │  (Serverless + SSL) │                     │        │   │
│  │              └───────────────────────┘                     │        │   │
│  │                                                           │        │   │
│  │   ┌─────────────────────────────────────────────────────┐│        │   │
│  │   │              Integration Layer                       ││        │   │
│  │   │  Slack │ Discord │ HubSpot │ Stripe │ Notion │ etc   ││        │   │
│  │   └─────────────────────────────────────────────────────┘│        │   │
│  │                                                           │        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                  REAL-TIME LAYER (WebSocket)                       │   │
│  │                                                                     │   │
│  │   WebSocket Server @ ws://localhost:3001/ws                      │   │
│  │   • Real-time agent updates                                         │   │
│  │   • Broadcast messages                                              │   │
│  │   • Typing indicators (future)                                      │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### 1. User Registration & Agent Creation

```
User → POST /api/auth/register
  ↓
Express → Validate input → bcrypt.hash(password)
  ↓
Prisma → user.create({ email, password, name, company })
  ↓
JWT → sign({ userId, email }, JWT_SECRET, 7d)
  ↓
Response → { token, user }
  ↓
User selects agents → POST /api/agents/create
  ↓
For each agent type:
  → agent.create({ userId, type, email, status: 'active' })
  → task.create({ userId, agentId, title: 'Initial analysis', ... })
  → message.create({ userId, agentId, from: 'agent', content: welcomeMsg })
  ↓
Response → { agents: [...], message: 'Agents created' }
```

### 2. Agent Chat Flow (AI Response)

```
User → POST /api/agents/:id/chat
  ↓
Auth Middleware → Verify JWT → req.user = { userId, email }
  ↓
Find Agent → prisma.agent.findFirst({ id, userId })
  ↓
Build Prompt:
  "You are {agent.name}, {agent.type}
   Business context: {agent.businessDescription}
   User question: {message}"
  ↓
smartInfer(prompt) → Try Vultr first
  ↓
Vultr API → llama-3.3-70b-instruct
  ↓
Success? → Return response
  ↓
Fail? → Fallback to Gemini API → gemini-2.0-flash
  ↓
Save to Database:
  → message.create({ from: 'user', content: message })
  → message.create({ from: 'agent', content: response })
  ↓
Response → { response, message: savedMessage }
```

### 3. Multi-Step Agentic Workflow

```
User → POST /api/workflow/run
  { workflowId: 'competitor-analysis', businessUrl: '...' }
  ↓
Workflow Engine → vultrAgent(systemPrompt, userMessage, tools)
  ↓
Step 1: Analyze Request
  → "I need to analyze competitors for {businessUrl}"
  ↓
Step 2: Tool Call - scrapeWebsite(businessUrl)
  → Playwright → Browser automation
  → Extract: title, description, content
  → Return JSON result
  ↓
Step 3: Tool Call - searchCompetitors(industry)
  → Web search (via Gemini tool)
  → Return competitor list
  ↓
Step 4: Tool Call - analyzeEachCompetitor(competitors)
  → Parallel scraping of each competitor
  → Extract: features, pricing, positioning
  → Return analysis
  ↓
Step 5: Synthesize Report
  → Combine all data
  → Generate strategic recommendations
  → Return final output
  ↓
Save Results → auditResult.create({ strategy, competitorData, ... })
  ↓
Response → { output, steps: [...], toolCalls: [...] }
```

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │       │    Agent    │       │    Task     │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────┤ id (PK)     │◄──────┤ id (PK)     │
│ email (UQ)  │       │ userId (FK) │       │ userId (FK) │
│ password    │       │ type        │       │ agentId(FK) │
│ name        │       │ name        │       │ title       │
│ company     │       │ email (UQ)  │       │ description │
│ businessType│       │ status      │       │ status      │
│ createdAt   │       │ businessDesc│       │ priority    │
│ updatedAt   │       │ createdAt   │       │ dueDate     │
└─────────────┘       │ updatedAt   │       │ result      │
       │              └─────────────┘       │ createdAt   │
       │                     │                │ updatedAt   │
       │                     │                └─────────────┘
       │                     │
       │              ┌─────────────┐
       │              │   Message   │
       │              ├─────────────┤
       │              │ id (PK)     │
       └──────────────┤ userId (FK) │
                      │ agentId(FK) │
                      │ from        │
                      │ to          │
                      │ subject     │
                      │ content     │
                      │ read        │
                      │ createdAt   │
                      └─────────────┘

┌─────────────────────┐       ┌─────────────┐
│   BusinessProfile   │       │AuditResult  │
├─────────────────────┤       ├─────────────┤
│ id (PK)             │       │ id (PK)     │
│ userId (FK, UQ)     │       │ userId (FK) │
│ businessName        │       │ status      │
│ description         │       │ strategy    │
│ websiteUrl          │       │ websiteAnal │
│ industry            │       │ competitorD │
│ goals (JSON)        │       │ serpData    │
│ audience (JSON)     │       │ newsSignals │
│ competitorUrls(JSON)│       │ redditInsight│
│ addonData (JSON)    │       │ errorMsg    │
│ createdAt           │       │ startedAt   │
│ updatedAt           │       │ completedAt │
└─────────────────────┘       │ updatedAt   │
                              └─────────────┘

┌─────────────┐
│ Integration │
├─────────────┤
│ id (PK)     │
│ userId (FK) │
│ type        │
│ name        │
│ status      │
│ accessToken │
│ refreshToken│
│ metadata    │
│ createdAt   │
│ updatedAt   │
└─────────────┘
```

### Schema Design Principles

1. **UUID Primary Keys** - Avoid sequential ID exposure
2. **Foreign Key Constraints** - Data integrity via Prisma relations
3. **JSON Fields** - Flexible storage for arrays/objects (goals, competitorUrls)
4. **Timestamps** - All entities have createdAt/updatedAt
5. **Soft Deletes** - Not implemented (future: add `deletedAt`)
6. **Indexes** - User lookups, agent queries, message filtering

---

## 🔐 Security Architecture

### Authentication Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Client    │     │   Express    │     │   Database   │
└──────────────┘     └──────────────┘     └──────────────┘
       │                    │                    │
       │ POST /register     │                    │
       │ { email, pass }    │                    │
       │───────────────────►│                    │
       │                    │ bcrypt.hash(10)    │
       │                    │───────────────────►│
       │                    │ user.create()      │
       │                    │◄───────────────────│
       │                    │ jwt.sign(7d)       │
       │ { token, user }    │                    │
       │◄───────────────────│                    │
       │                    │                    │
       │ GET /api/agents    │                    │
       │ Authorization:     │                    │
       │ Bearer TOKEN       │                    │
       │───────────────────►│                    │
       │                    │ jwt.verify()     │
       │                    │◄──────valid───────┤
       │                    │ req.user = decoded│
       │ { agents }         │                    │
       │◄───────────────────│                    │
```

### Security Layers

| Layer | Implementation | Purpose |
|-------|---------------|---------|
| **Transport** | HTTPS (Let's Encrypt) | Encrypt all traffic |
| **Headers** | Helmet.js | Security headers (CSP, HSTS, etc.) |
| **CORS** | Express CORS | Origin whitelist |
| **Auth** | JWT + bcrypt | Stateless auth, hashed passwords |
| **Rate Limit** | express-rate-limit | DDoS protection (30 req/min) |
| **Validation** | Manual checks | Input sanitization |
| **Secrets** | Environment vars | No hardcoded keys |

---

## 🎯 AI Architecture

### Model Routing Strategy

```javascript
// Task Type → Model Selection

const VULTR_MODELS = {
  fast:      'llama-3.1-8b-instruct',     // Simple Q&A, greetings
  balanced:  'llama-3.1-70b-instruct',    // Default reasoning
  reasoning: 'llama-3.3-70b-instruct',     // Deep analysis, strategy
  code:      'codellama-34b-instruct',    // Code generation
};

// Usage Examples:
// - Chat greeting          → fast (low latency)
// - Strategic analysis      → reasoning (best quality)
// - Financial modeling      → reasoning (math heavy)
// - Content generation      → balanced (good default)
```

### Fallback Chain

```
User Request
    │
    ▼
┌─────────────────────┐
│ Try Vultr Primary │
│ (llama-3.3-70b)    │
└─────────────────────┘
    │
    ├─► Success → Return response
    │
    └─► Fail (timeout/error)
        │
        ▼
    ┌─────────────────────┐
    │ Fallback to Gemini │
    │ (gemini-2.0-flash) │
    └─────────────────────┘
        │
        ├─► Success → Return response
        │
        └─► Fail
            │
            ▼
        Demo Mode Fallback
        (Canned responses)
```

---

## 📊 Performance Characteristics

### Latency Budgets

| Operation | Target | Typical | Max |
|-----------|--------|---------|-----|
| Health Check | 100ms | 50ms | 500ms |
| Auth (login) | 200ms | 150ms | 500ms |
| DB Query | 50ms | 20ms | 100ms |
| AI Response (Vultr) | 3s | 2s | 10s |
| AI Response (Gemini) | 2s | 1.5s | 5s |
| Page Load | 1s | 800ms | 2s |

### Throughput

- **Rate Limit:** 30 req/min per IP
- **Concurrent AI Calls:** Limited by Vultr/Gemini quotas
- **DB Connections:** 20 (Neon default)
- **WebSocket Connections:** Unlimited (memory bounded)

### Caching Strategy

| Layer | Cache | TTL | Invalidation |
|-------|-------|-----|--------------|
| Browser | Static assets | 1 year | File hash in filename |
| Nginx | Static assets | 1 year | Same as above |
| API | None (real-time) | N/A | N/A |
| Database | Query cache | 1 min | Write operations |

---

## 🔧 Scalability Considerations

### Current Limits (Single VM)

- **Users:** ~10,000 (DB size constraint)
- **Concurrent connections:** ~1,000 (Node.js event loop)
- **AI requests/minute:** ~60 (rate limits)
- **Data transfer:** ~100GB/month (bandwidth)

### Scaling Path

```
Phase 1: Vertical (Current)
  Single Vultr VM (2GB → 4GB → 8GB)
  
Phase 2: Horizontal
  Multiple backend instances
  Load balancer (Nginx)
  Shared Neon database
  
Phase 3: Advanced
  Kubernetes cluster
  Read replicas for DB
  Redis for caching
  CDN for static assets
```

---

## 🚀 Deployment Architecture

### Docker Compose Stack

```yaml
services:
  frontend:
    build: .
    ports: ["80:80"]
    restart: unless-stopped
    
  backend:
    build: ./server
    ports: ["3001:3001"]
    env_file: ./server/.env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3001/health"]
      interval: 30s
```

### Production Checklist

- [ ] Docker images built and tagged
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Health checks passing
- [ ] SSL certificates installed
- [ ] Backups configured
- [ ] Monitoring enabled
- [ ] Rate limits tested
- [ ] Failover tested (stop/start containers)

---

## 📚 Related Documentation

- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Step-by-step deployment
- [API Documentation](API_DOCUMENTATION.md) - API endpoints
- [Security Guide](SECURITY.md) - Security best practices
- [Testing Guide](TESTING.md) - Testing strategy

---

**Designed for scale. Built for reliability. Optimized for Vultr. 🚀**
