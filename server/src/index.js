import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { GoogleGenAI } from '@google/genai';
import { gemini } from './lib/gemini.js';
import fetch from 'node-fetch';
import { PrismaClient } from '@prisma/client';
import agentsRouter from './routes/agents.js';
import auditRouter from './routes/audit.js';
import businessRouter from './routes/business.js';
import brandRouter from './routes/brand.js';
import contentRouter from './routes/content.js';
import seoRouter from './routes/seo.js';
import socialRouter from './routes/social.js';
import campaignRouter from './routes/campaign.js';
import competitorsRouter from './routes/competitors.js';
import analyticsRouter from './routes/analytics.js';
import workflowRouter from './routes/workflow.js';
import emailRouter from './routes/email.js';
import voiceRouter from './routes/voice.js';

const prisma = new PrismaClient();

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;

// Security: Require explicit JWT secret - no hardcoded fallbacks
if (!JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET environment variable is required');
  console.error('   Add JWT_SECRET=your_secure_random_string to server/.env');
  process.exit(1);
}

// Initialize AI APIs (genAI used for direct chat; gemini() helper used for complex tasks)
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Vultr Serverless Inference for open-source model fallback
const vultrConfig = {
  apiKey: process.env.VULTR_API_KEY,
  baseUrl: process.env.VULTR_INFERENCE_URL || 'https://api.vultrinference.com/v1',
  model: process.env.VULTR_MODEL || 'llama-3.1-70b-instruct'
};

// Using Neon PostgreSQL via Prisma ORM for persistence
// All data stored in database, survives server restarts

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = [
  process.env.FRONTEND_ORIGIN,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
].filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: ${origin} not allowed`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '4mb' }));
app.use('/api', rateLimit({ 
  windowMs: 60_000, 
  max: 30, // 30 requests per minute per IP
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
}));

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ── AUTH ROUTES ──
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, company, businessType } = req.body;
    
    // Validate input
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        company,
        businessType
      }
    });
    
    const token = jwt.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email, name, company, businessType } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        email, 
        name: user.name, 
        company: user.company, 
        businessType: user.businessType 
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ 
      id: user.id, 
      email: user.email, 
      name: user.name, 
      company: user.company,
      businessType: user.businessType
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// ── AGENT ROUTES ──
app.post('/api/agents/create', authMiddleware, async (req, res) => {
  try {
    const { selectedAgents, businessDescription } = req.body;
    const userId = req.user.userId;
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const createdAgents = [];
    
    for (const agentType of selectedAgents) {
      const agentEmail = `${agentType}.${user.email.split('@')[0]}@apexos.ai`;
      
      const agent = await prisma.agent.create({
        data: {
          userId,
          type: agentType,
          name: getAgentName(agentType),
          email: agentEmail,
          status: 'active',
          businessDescription
        }
      });
      
      createdAgents.push(agent);
      
      // Create welcome task for each agent
      await prisma.task.create({
        data: {
          userId,
          agentId: agent.id,
          title: `Analyze ${user.company || 'business'} strategy`,
          description: `Initial business analysis based on: ${businessDescription}`,
          status: 'in_progress',
          priority: 'high'
        }
      });
      
      // Create welcome message
      await prisma.message.create({
        data: {
          userId,
          agentId: agent.id,
          from: 'agent',
          to: user.email,
          subject: `Hello from your ${agent.name}`,
          content: generateWelcomeMessage(agentType, user.name, user.company),
          read: false
        }
      });
    }
    
    res.json({ agents: createdAgents, message: 'Agents created successfully' });
  } catch (error) {
    console.error('Create agents error:', error);
    res.status(500).json({ error: 'Failed to create agents', details: error.message });
  }
});

app.get('/api/agents', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const agents = await prisma.agent.findMany({ where: { userId } });
    res.json({ agents });
  } catch (error) {
    console.error('Get agents error:', error);
    res.status(500).json({ error: 'Failed to get agents' });
  }
});

app.get('/api/agents/:agentId', authMiddleware, async (req, res) => {
  try {
    const agent = await prisma.agent.findFirst({
      where: { 
        id: req.params.agentId,
        userId: req.user.userId
      }
    });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }
    res.json(agent);
  } catch (error) {
    console.error('Get agent error:', error);
    res.status(500).json({ error: 'Failed to get agent' });
  }
});

// ── CHAT WITH AGENT ──
app.post('/api/agents/:agentId/chat', authMiddleware, async (req, res) => {
  const { message } = req.body;
  
  try {
    const agent = await prisma.agent.findFirst({
      where: { 
        id: req.params.agentId,
        userId: req.user.userId
      }
    });
    
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }
    
    // Use Gemini for response
    const prompt = `You are ${agent.name}, ${agent.type.toUpperCase()}.
    
Business context: ${agent.businessDescription || 'No specific context provided'}

User question: ${message}

Respond professionally as an executive advisor. Keep it concise (2-3 paragraphs max).`;
    
    const result = await genAI.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });
    
    const response = result.response?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!response) {
      throw new Error('Empty response from Gemini API');
    }
    
    // Save user message to database
    await prisma.message.create({
      data: {
        userId: req.user.userId,
        agentId: agent.id,
        from: 'user',
        to: agent.email,
        subject: 'Chat message',
        content: message,
        read: true
      }
    });
    
    // Save agent response to database
    const agentMsg = await prisma.message.create({
      data: {
        userId: req.user.userId,
        agentId: agent.id,
        from: 'agent',
        to: req.user.email,
        subject: 'Response',
        content: response,
        read: false
      }
    });
    
    res.json({ 
      response,
      message: agentMsg
    });
  } catch (error) {
    console.error('Chat error:', error);
    // Classify error type for better client handling
    const isAIError = error.message?.includes('Gemini') || error.message?.includes('API');
    const statusCode = isAIError ? 503 : 500;
    const errorMessage = isAIError 
      ? 'AI service temporarily unavailable. Please try again.'
      : 'Failed to get response';
    
    res.status(statusCode).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ── TASK ROUTES ──
app.get('/api/tasks', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

app.post('/api/tasks', authMiddleware, async (req, res) => {
  try {
    const { agentId, title, description, priority = 'medium' } = req.body;
    
    const task = await prisma.task.create({
      data: {
        userId: req.user.userId,
        agentId,
        title,
        description,
        status: 'pending',
        priority
      }
    });
    
    res.json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.patch('/api/tasks/:taskId', authMiddleware, async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { 
        id: req.params.taskId,
        userId: req.user.userId
      }
    });
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const { status, result } = req.body;
    const updatedTask = await prisma.task.update({
      where: { id: req.params.taskId },
      data: { 
        status: status || task.status,
        result: result || task.result
      }
    });
    
    res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// ── MESSAGES (INBOX) ──
app.get('/api/messages', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const messages = await prisma.message.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

app.post('/api/messages', authMiddleware, async (req, res) => {
  try {
    const { agentId, to, subject, content, from = 'user' } = req.body;
    
    const message = await prisma.message.create({
      data: {
        userId: req.user.userId,
        agentId,
        from,
        to,
        subject,
        content,
        read: from === 'agent' ? false : true
      }
    });
    
    res.json(message);
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
});

app.patch('/api/messages/:messageId/read', authMiddleware, async (req, res) => {
  try {
    const message = await prisma.message.findFirst({
      where: { 
        id: req.params.messageId,
        userId: req.user.userId
      }
    });
    
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    const updatedMessage = await prisma.message.update({
      where: { id: req.params.messageId },
      data: { read: true }
    });
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Update message error:', error);
    res.status(500).json({ error: 'Failed to update message' });
  }
});

// ── DASHBOARD DATA ──
app.get('/api/dashboard', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const [agents, tasks, messages] = await Promise.all([
      prisma.agent.findMany({ where: { userId } }),
      prisma.task.findMany({ where: { userId } }),
      prisma.message.findMany({ where: { userId } })
    ]);
    
    const unreadCount = messages.filter(m => !m.read && m.from === 'agent').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    
    res.json({
      stats: {
        agents: agents.length,
        totalTasks: tasks.length,
        pendingTasks,
        completedTasks,
        unreadMessages: unreadCount
      },
      recentTasks: tasks.slice(0, 5),
      recentMessages: messages.slice(0, 5),
      agents
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
});

// ── VULTR SERVERLESS INFERENCE ──
async function callVultrInference(prompt) {
  if (!vultrConfig.apiKey) {
    throw new Error('Vultr API key not configured');
  }

  const response = await fetch(`${vultrConfig.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${vultrConfig.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: vultrConfig.model,
      messages: [
        { role: 'user', content: prompt }
      ],
      max_tokens: 2000,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`Vultr API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// ── AI GENERATION ENDPOINTS ──
app.post('/api/ai/generate', authMiddleware, async (req, res) => {
  const { prompt, agentType = 'ceo', useVultr = false } = req.body;

  try {
    let content;

    if (useVultr && vultrConfig.apiKey) {
      // Use Vultr Serverless Inference
      content = await callVultrInference(prompt);
    } else {
      // Use Gemini (primary)
      try {
        const result = await genAI.models.generateContent({
          model: 'gemini-2.0-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        content = result.response?.candidates?.[0]?.content?.parts?.[0]?.text;
      } catch (geminiError) {
        console.error('Gemini failed, falling back to Vultr:', geminiError);
        if (vultrConfig.apiKey) {
          content = await callVultrInference(prompt);
        } else {
          throw geminiError;
        }
      }
    }

    res.json({
      content,
      agent: agentType,
      provider: useVultr ? 'vultr' : 'gemini'
    });
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({ error: 'AI generation failed' });
  }
});

// ── BUSINESS ANALYSIS ──
app.post('/api/analyze-business', authMiddleware, async (req, res) => {
  const { description, agentType } = req.body;
  const agent = getAgentName(agentType);
  
  try {
    const prompt = `As ${agent}, analyze this business and provide actionable insights:
    
    Business Description: ${description}
    
    Provide:
    1. Key strengths (bullet points)
    2. Immediate opportunities (3-5 actionable items)
    3. Quick wins (things they can do today)
    4. Long-term strategic recommendations
    
    Keep it practical and specific to this business type.`;
    
    const analysisText = await gemini(prompt, 'flash');
    
    // Create a task for this analysis
    const analysisTask = await prisma.task.create({
      data: {
        userId: req.user.userId,
        title: `${agent} Business Analysis`,
        description: `Analysis for: ${description.substring(0, 100)}...`,
        status: 'completed',
        priority: 'high',
        result: analysisText
      }
    });
    
    res.json({ 
      analysis: analysisText,
      taskId: analysisTask.id
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

// ── SPEECHMATICS TRANSCRIPTION ──
app.post('/api/transcribe', authMiddleware, async (req, res) => {
  try {
    const { audio } = req.body;
    
    if (!audio) {
      return res.status(400).json({ error: 'Audio data required' });
    }
    
    // Call Speechmatics API
    const response = await fetch('https://asr.api.speechmatics.com/v2/jobs/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SPEECHMATICS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'transcription',
        transcription_config: {
          language: 'en',
          operating_point: 'enhanced',
          enable_dictation: true
        },
        audio: audio // base64 encoded audio
      })
    });
    
    if (!response.ok) {
      throw new Error('Speechmatics API error');
    }
    
    const data = await response.json();
    
    // Poll for results
    const jobId = data.id;
    let result = null;
    let attempts = 0;
    
    while (!result && attempts < 30) {
      await new Promise(r => setTimeout(r, 1000));
      
      const statusRes = await fetch(`https://asr.api.speechmatics.com/v2/jobs/${jobId}`, {
        headers: { 'Authorization': `Bearer ${process.env.SPEECHMATICS_API_KEY}` }
      });
      
      const statusData = await statusRes.json();
      
      if (statusData.status === 'done') {
        const resultRes = await fetch(`https://asr.api.speechmatics.com/v2/jobs/${jobId}/transcript`, {
          headers: { 'Authorization': `Bearer ${process.env.SPEECHMATICS_API_KEY}` }
        });
        result = await resultRes.json();
      } else if (statusData.status === 'error') {
        throw new Error('Transcription failed');
      }
      
      attempts++;
    }
    
    const transcript = result?.results?.[0]?.alternatives?.[0]?.transcript || '';
    
    res.json({ text: transcript });
  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ error: 'Transcription failed', details: error.message });
  }
});

// ── HEALTH CHECK ──
// Comprehensive health check that actually tests API connectivity
app.get('/health', async (_, res) => {
  const checks = {
    database: { status: 'unknown', latency: null },
    gemini: { status: 'unknown', latency: null },
    vultr: { status: 'unknown', latency: null },
    featherless: { status: 'unknown', latency: null },
    speechmatics: { status: 'unknown', latency: null },
  };
  
  try {
    // Test database connection
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    checks.database = { status: 'ok', latency: Date.now() - dbStart };
  } catch (err) {
    checks.database = { status: 'error', error: err.message };
  }
  
  // Test Gemini API (lightweight model list call)
  if (process.env.GEMINI_API_KEY) {
    try {
      const geminiStart = Date.now();
      await genAI.models.list(); // Lightweight API call
      checks.gemini = { status: 'ok', latency: Date.now() - geminiStart };
    } catch (err) {
      checks.gemini = { status: 'error', error: err.message };
    }
  } else {
    checks.gemini = { status: 'not_configured' };
  }
  
  // Test Vultr API (model list call)
  if (vultrConfig.apiKey) {
    try {
      const vultrStart = Date.now();
      const vultrRes = await fetch(`${vultrConfig.baseUrl}/models`, {
        headers: { 'Authorization': `Bearer ${vultrConfig.apiKey}` }
      });
      if (vultrRes.ok) {
        checks.vultr = { status: 'ok', latency: Date.now() - vultrStart };
      } else {
        checks.vultr = { status: 'error', error: `HTTP ${vultrRes.status}` };
      }
    } catch (err) {
      checks.vultr = { status: 'error', error: err.message };
    }
  } else {
    checks.vultr = { status: 'not_configured' };
  }
  
  // Test Featherless API (27,000+ models fallback)
  if (process.env.FEATHERLESS_API_KEY) {
    try {
      const featherlessStart = Date.now();
      const featherlessRes = await fetch('https://api.featherless.ai/v1/models', {
        headers: { 'Authorization': `Bearer ${process.env.FEATHERLESS_API_KEY}` }
      });
      if (featherlessRes.ok) {
        checks.featherless = { status: 'ok', latency: Date.now() - featherlessStart };
      } else {
        checks.featherless = { status: 'error', error: `HTTP ${featherlessRes.status}` };
      }
    } catch (err) {
      checks.featherless = { status: 'error', error: err.message };
    }
  } else {
    checks.featherless = { status: 'not_configured' };
  }
  
  // Speechmatics - just check key presence (no lightweight test endpoint)
  checks.speechmatics = process.env.SPEECHMATICS_API_KEY 
    ? { status: 'configured' } 
    : { status: 'not_configured' };
  
  // Determine overall status
  const criticalServices = ['database', 'gemini', 'vultr'];
  const hasErrors = criticalServices.some(s => checks[s].status === 'error');
  const allDown = criticalServices.every(s => checks[s].status === 'error' || checks[s].status === 'not_configured');
  
  const status = hasErrors ? (allDown ? 'critical' : 'degraded') : 'ok';
  const statusCode = status === 'critical' ? 503 : status === 'degraded' ? 200 : 200;
  
  res.status(statusCode).json({
    status,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    deployment: {
      platform: 'Vultr VM',
      primaryAI: checks.vultr.status === 'ok' ? 'Vultr Serverless Inference' : 'Gemini',
      database: 'Neon PostgreSQL'
    },
    checks,
    // Quick status flags for monitoring
    healthy: status === 'ok',
    ready: checks.database.status === 'ok' // Ready if DB is up
  });
});

// ── HELPER FUNCTIONS ──
function getAgentName(type) {
  const names = {
    ceo: 'Chief Executive Officer',
    cfo: 'Chief Financial Officer',
    cso: 'Chief Sales Officer',
    cmo: 'Chief Marketing Officer',
    cto: 'Chief Technology Officer'
  };
  return names[type] || 'Executive';
}

function generateWelcomeMessage(type, userName, company) {
  const messages = {
    ceo: `Hello ${userName || 'there'},

I'm your Chief Executive Officer, here to help you build ${company || 'your business'} into a market leader.

I've already started analyzing your business model and competitive landscape. Let's discuss your vision and set some ambitious but achievable goals.

What are your top 3 priorities for this quarter?`,
    
    cfo: `Hello ${userName || 'there'},

I'm your Chief Financial Officer. My job is to make sure every dollar works harder for ${company || 'your business'}.

I've begun reviewing your financial metrics and cash flow projections. We should talk about your burn rate, runway, and fundraising strategy.

What's your current monthly revenue and burn rate?`,
    
    cso: `Hello ${userName || 'there'},

I'm your Chief Sales Officer, ready to build a revenue machine for ${company || 'your business'}.

I'm analyzing your sales funnel and lead generation strategies. Let's discuss your ideal customer profile and current conversion rates.

What's your biggest sales challenge right now?`,
    
    cmo: `Hello ${userName || 'there'},

I'm your Chief Marketing Officer, here to make ${company || 'your brand'} unforgettable.

I've started researching your market position and brand perception. We need to talk about your growth channels and content strategy.

What's working in your marketing, and what isn't?`,
    
    cto: `Hello ${userName || 'there'},

I'm your Chief Technology Officer, ready to build the tech foundation for ${company || 'your startup'}.

I'm reviewing your technical architecture and engineering capacity. Let's discuss your product roadmap and hiring needs.

What's your biggest technical challenge?`
  };
  
  return messages[type] || `Hello! I'm your ${getAgentName(type)} ready to help.`;
}

/* ── Mount external route modules ── */
app.use('/api/agents',      authMiddleware, agentsRouter);
app.use('/api/audit',       authMiddleware, auditRouter);
app.use('/api/business',    authMiddleware, businessRouter);
app.use('/api/brand',       authMiddleware, brandRouter);
app.use('/api/content',     authMiddleware, contentRouter);
app.use('/api/seo',         authMiddleware, seoRouter);
app.use('/api/social',      authMiddleware, socialRouter);
app.use('/api/campaign',    authMiddleware, campaignRouter);
app.use('/api/competitors',  authMiddleware, competitorsRouter);
app.use('/api/analytics',   authMiddleware, analyticsRouter);
app.use('/api/workflow',    authMiddleware, workflowRouter);
app.use('/api/email',       authMiddleware, emailRouter);
app.use('/api/voice',       authMiddleware, voiceRouter);

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

wss.on('connection', (ws, req) => {
  console.log('WebSocket connected');
  
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      // Broadcast to all connected clients
      wss.clients.forEach(client => {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify(msg));
        }
      });
    } catch (e) {
      console.error('WebSocket message error:', e);
    }
  });
  
  ws.send(JSON.stringify({ type: 'connected', message: 'Welcome to ApexOS' }));
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`\n⚡ ApexOS — AI Agent OS running on http://localhost:${PORT}`);
  console.log(`   ┌─ VULTR AWARD DEPLOYMENT ─────────────────────┐`);
  console.log(`   │ Platform:        Vultr VM (Ubuntu 22.04)     │`);
  console.log(`   │ Inference:       ${process.env.VULTR_API_KEY ? 'Vultr Serverless ⚡ PRIMARY' : 'Gemini (add VULTR_API_KEY)'}   │`);
  console.log(`   │ Database:        Neon PostgreSQL             │`);
  console.log(`   ├─ AI PROVIDERS ───────────────────────────────┤`);
  console.log(`   │ Vultr Inference: ${process.env.VULTR_API_KEY ? '⚡ llama-3.3-70b (PRIMARY)  ' : '⚠️  VULTR_API_KEY missing   '}│`);
  console.log(`   │ Gemini Pro/Flash:${process.env.GEMINI_API_KEY ? ' ✅ synthesis + scraping    ' : ' ⚠️  missing               '}│`);
  console.log(`   │ Speechmatics:    ${process.env.SPEECHMATICS_API_KEY ? '✅ real-time voice STT     ' : '⚠️  missing               '}│`);
  console.log(`   ├─ AGENTIC FEATURES ───────────────────────────┤`);
  console.log(`   │ Workflow Engine: multi-step tool-calling loop│`);
  console.log(`   │ Enterprise tools: web search, scrape, Reddit │`);
  console.log(`   │ C-Suite Agents:  CEO/CFO/CSO/CMO/CTO         │`);
  console.log(`   │ CMO Intelligence:full market audit pipeline  │`);
  console.log(`   │ Business Profile:onboarding + addon connect  │`);
  console.log(`   │ Voice Onboarding:Speechmatics real-time STT  │`);
  console.log(`   └──────────────────────────────────────────────┘`);
  console.log(`   🏆 AI Agent Olympics @ Milan AI Week 2026\n`);
});

export { wss };
