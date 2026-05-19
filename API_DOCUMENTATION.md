# ApexOS - API Documentation

> Complete API reference for the AI C-Suite Platform
> **Version:** 1.0.0  
> **Base URL:** `http://localhost:3001` (development) / `https://your-vultr-vm.com` (production)

---

## 🔐 Authentication

All API endpoints (except `/health`) require Bearer token authentication.

```http
Authorization: Bearer <jwt_token>
```

### Obtain Token
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "company": "Acme Inc"
  }
}
```

---

## 📊 Health & Status

### GET /health

Comprehensive health check with actual API connectivity tests.

**No authentication required**

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-05-19T10:30:00.000Z",
  "version": "1.0.0",
  "deployment": {
    "platform": "Vultr VM",
    "primaryAI": "Vultr Serverless Inference",
    "database": "Neon PostgreSQL"
  },
  "checks": {
    "database": { "status": "ok", "latency": 15 },
    "gemini": { "status": "ok", "latency": 245 },
    "vultr": { "status": "ok", "latency": 189 },
    "speechmatics": { "status": "configured" }
  },
  "healthy": true,
  "ready": true
}
```

**Status Codes:**
- `200` - Healthy or degraded (check `healthy` field)
- `503` - Critical (all services down)

---

## 👤 Authentication Endpoints

### POST /api/auth/register

Register a new user and create their account.

**Request:**
```json
{
  "email": "founder@startup.com",
  "password": "securePassword123",
  "name": "Jane Founder",
  "company": "Startup Inc",
  "businessType": "SaaS"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "founder@startup.com",
    "name": "Jane Founder",
    "company": "Startup Inc",
    "businessType": "SaaS"
  }
}
```

**Errors:**
- `400` - User already exists or missing required fields
- `500` - Database error

### POST /api/auth/login

Authenticate and receive JWT token.

**Request:**
```json
{
  "email": "founder@startup.com",
  "password": "securePassword123"
}
```

**Response:** Same as register

**Errors:**
- `400` - Invalid credentials
- `401` - Authentication failed

### GET /api/auth/me

Get current authenticated user profile.

**Response:**
```json
{
  "id": "uuid",
  "email": "founder@startup.com",
  "name": "Jane Founder",
  "company": "Startup Inc",
  "businessType": "SaaS"
}
```

---

## 🤖 Agent Endpoints

### POST /api/agents/create

Create AI agents for the authenticated user.

**Request:**
```json
{
  "selectedAgents": ["ceo", "cmo", "cfo"],
  "businessDescription": "We are a B2B SaaS startup helping teams collaborate"
}
```

**Response:**
```json
{
  "agents": [
    {
      "id": "agent-uuid",
      "type": "ceo",
      "name": "Chief Executive Officer",
      "email": "ceo.founder@startup.com",
      "status": "active",
      "createdAt": "2026-05-19T10:30:00.000Z"
    }
  ],
  "message": "Agents created successfully"
}
```

**Side Effects:**
- Creates welcome tasks for each agent
- Sends welcome messages to user inbox

### GET /api/agents

List all agents for the authenticated user.

**Response:**
```json
{
  "agents": [
    {
      "id": "agent-uuid",
      "type": "ceo",
      "name": "Chief Executive Officer",
      "email": "ceo.founder@startup.com",
      "status": "active",
      "businessDescription": "We are a B2B SaaS...",
      "createdAt": "2026-05-19T10:30:00.000Z",
      "updatedAt": "2026-05-19T10:30:00.000Z"
    }
  ]
}
```

### GET /api/agents/:agentId

Get detailed information about a specific agent.

**Response:** Single agent object (same structure as list items)

**Errors:**
- `404` - Agent not found

### POST /api/agents/:agentId/chat

Send a message to an AI agent and receive a response.

**Request:**
```json
{
  "message": "What's our Q3 strategy?"
}
```

**Response:**
```json
{
  "response": "Based on your current market position...",
  "message": {
    "id": "msg-uuid",
    "from": "agent",
    "to": "founder@startup.com",
    "content": "Based on your current market position...",
    "createdAt": "2026-05-19T10:31:00.000Z"
  }
}
```

**AI Processing:**
- Uses Vultr Serverless Inference (llama-3.3-70b) as PRIMARY
- Falls back to Gemini if Vultr unavailable
- Persists both user message and agent response to database

**Errors:**
- `404` - Agent not found
- `503` - AI service unavailable (with retry suggestion)

---

## ✅ Task Endpoints

### GET /api/tasks

List all tasks for the authenticated user.

**Response:**
```json
{
  "tasks": [
    {
      "id": "task-uuid",
      "title": "Analyze Q3 growth strategy",
      "description": "Review market position and recommend growth levers",
      "status": "in_progress",
      "priority": "high",
      "agentId": "agent-uuid",
      "result": null,
      "createdAt": "2026-05-19T10:30:00.000Z",
      "updatedAt": "2026-05-19T10:30:00.000Z"
    }
  ]
}
```

**Status Values:** `pending`, `in_progress`, `completed`, `failed`

### POST /api/tasks

Create a new task.

**Request:**
```json
{
  "agentId": "agent-uuid",
  "title": "Create marketing calendar",
  "description": "Generate 30-day content calendar for LinkedIn",
  "priority": "medium"
}
```

**Response:** Created task object

### PATCH /api/tasks/:taskId

Update task status and/or result.

**Request:**
```json
{
  "status": "completed",
  "result": "30-day calendar generated with 24 posts..."
}
```

**Response:** Updated task object

**Errors:**
- `404` - Task not found or not owned by user

---

## 📧 Inbox/Message Endpoints

### GET /api/messages

Get all messages (inbox) for the authenticated user.

**Response:**
```json
{
  "messages": [
    {
      "id": "msg-uuid",
      "from": "agent",
      "to": "founder@startup.com",
      "subject": "Hello from your CEO",
      "content": "I'm your Chief Executive Officer...",
      "read": false,
      "agentId": "agent-uuid",
      "createdAt": "2026-05-19T10:30:00.000Z"
    }
  ]
}
```

### POST /api/messages

Send a message (email-style).

**Request:**
```json
{
  "agentId": "agent-uuid",
  "to": "ceo.founder@startup.com",
  "subject": "Question about fundraising",
  "content": "When should we start our Series A?"
}
```

### PATCH /api/messages/:messageId/read

Mark a message as read.

**Response:** Updated message object with `read: true`

---

## 📊 Dashboard Endpoints

### GET /api/dashboard

Get comprehensive dashboard data.

**Response:**
```json
{
  "stats": {
    "agents": 5,
    "totalTasks": 12,
    "pendingTasks": 3,
    "completedTasks": 8,
    "unreadMessages": 2
  },
  "recentTasks": [...],
  "recentMessages": [...],
  "agents": [...]
}
```

---

## 🤖 AI Generation Endpoints

### POST /api/ai/generate

Generate AI content using the primary AI engine (Vultr) with Gemini fallback.

**Request:**
```json
{
  "prompt": "Write a compelling LinkedIn post about AI in business",
  "agentType": "cmo",
  "useVultr": true
}
```

**Response:**
```json
{
  "content": "🚀 The future of business is AI-powered...",
  "agent": "cmo",
  "provider": "vultr",
  "model": "llama-3.3-70b-instruct"
}
```

**Providers:** `vultr` (primary), `gemini` (fallback)

### POST /api/analyze-business

Get strategic business analysis from a specific agent type.

**Request:**
```json
{
  "description": "We help remote teams stay productive with async video updates",
  "agentType": "ceo"
}
```

**Response:**
```json
{
  "analysis": "**Strategic Analysis**\n\n**Strengths:**\n- Clear value proposition...",
  "taskId": "task-uuid"
}
```

---

## 🎙️ Voice Endpoints

### GET /api/voice/token

Get Speechmatics authentication token for real-time transcription.

**Response:**
```json
{
  "token": "speechmatics_jwt_token"
}
```

### POST /api/voice/command

Process a voice command after transcription.

**Request:**
```json
{
  "text": "Create a task for the CMO to review our SEO strategy"
}
```

---

## 🔌 Integration Endpoints

Integration endpoints are available at `/api/integrations/*` for connecting external services (Slack, HubSpot, Stripe, etc.).

See [Integration Setup Guide](API_SETUP_GUIDE.md) for detailed configuration.

---

## 📈 Error Handling

All errors follow this format:

```json
{
  "error": "Human-readable error message",
  "details": "Additional details (dev mode only)"
}
```

**Status Codes:**

| Code | Meaning | When |
|------|---------|------|
| `200` | OK | Success |
| `400` | Bad Request | Invalid input, missing fields |
| `401` | Unauthorized | No/invalid JWT token |
| `403` | Forbidden | Valid token but insufficient permissions |
| `404` | Not Found | Resource doesn't exist |
| `429` | Too Many Requests | Rate limit exceeded (30 req/min) |
| `500` | Server Error | Unexpected error |
| `503` | Service Unavailable | AI provider down |

---

## 🚀 Rate Limiting

- **Limit:** 30 requests per minute per IP
- **Scope:** All `/api/*` endpoints
- **Headers:** Standard `RateLimit-*` headers included

---

## 🔒 Security

- JWT tokens expire after 7 days
- Passwords hashed with bcrypt (10 rounds)
- API keys never exposed to frontend (backend-only)
- Rate limiting prevents abuse
- Helmet.js for security headers

---

## 🧪 Testing

### cURL Examples

**Health Check:**
```bash
curl http://localhost:3001/health
```

**Login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password"}'
```

**Chat with Agent:**
```bash
curl -X POST http://localhost:3001/api/agents/AGENT_ID/chat \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"What should I focus on this quarter?"}'
```

---

## 📚 Additional Resources

- [Setup Guide](API_SETUP_GUIDE.md) - Complete setup instructions
- [Architecture Overview](#) - System architecture diagrams
- [Contributing](#) - Contribution guidelines

---

**Built for the AI Agent Olympics @ Milan AI Week 2026 🏆**
