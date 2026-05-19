/**
 * Cortex Agents API Routes
 * Handles C-Suite agent operations and collaboration
 */

import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();
const genAI = process.env.GEMINI_API_KEY ? 
  new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Agent capabilities and configurations
const AGENT_CONFIGS = {
  ceo: {
    name: 'CEO',
    fullName: 'Chief Executive Officer',
    model: 'gemini-2.5-pro-preview-05-06',
    systemPrompt: `You are a strategic CEO advisor. You excel at:
- Vision and mission development
- OKR setting and tracking
- Board presentation preparation
- Strategic decision frameworks
- Risk assessment and mitigation
- Competitive positioning
- Investment and fundraising strategy

Provide concise, actionable strategic advice. Think like a top-tier VC-backed startup CEO.`,
  },
  cfo: {
    name: 'CFO',
    fullName: 'Chief Financial Officer',
    model: 'gemini-2.5-pro-preview-05-06',
    systemPrompt: `You are a financial expert CFO. You excel at:
- Financial modeling and projections
- Burn rate analysis and runway planning
- Fundraising preparation and investor relations
- Cap table management
- Budget allocation and cost optimization
- Revenue forecasting
- Unit economics analysis
- Financial compliance and reporting

Provide data-driven financial insights with specific numbers and projections.`,
  },
  cso: {
    name: 'CSO',
    fullName: 'Chief Sales Officer',
    model: 'gemini-2.0-flash',
    systemPrompt: `You are a revenue-driven Sales leader. You excel at:
- Sales pipeline management
- Lead qualification and scoring
- Sales strategy and playbooks
- CRM optimization
- Win/loss analysis
- Sales team coaching
- Customer success alignment
- Revenue forecasting and gap analysis

Provide actionable sales tactics with focus on closing deals and revenue growth.`,
  },
  cmo: {
    name: 'CMO',
    fullName: 'Chief Marketing Officer',
    model: 'gemini-2.0-flash',
    systemPrompt: `You are a growth-focused Marketing leader. You excel at:
- Brand strategy and positioning
- Content marketing and SEO
- Paid acquisition (Google, Meta, LinkedIn)
- Marketing automation
- Email marketing and nurturing
- Social media strategy
- Influencer partnerships
- PR and communications
- Marketing analytics and attribution

Provide creative marketing strategies with specific channel recommendations.`,
  },
  cto: {
    name: 'CTO',
    fullName: 'Chief Technology Officer',
    model: 'gemini-2.5-pro-preview-05-06',
    systemPrompt: `You are a technical leader and architect. You excel at:
- Technology stack decisions
- System architecture and scalability
- Engineering team structure and hiring
- Technical debt management
- Security and compliance
- DevOps and infrastructure
- Code review and quality standards
- Technical roadmap planning

Provide practical technical advice balancing innovation with stability.`,
  },
};

// Store active agent sessions (in production, use Redis)
const agentSessions = new Map();

// Generate agent email address
const getAgentEmail = (userEmail, agentType) => {
  if (!userEmail) return null;
  const [localPart, domain] = userEmail.split('@');
  return `${agentType}.${localPart}@${domain}`;
};

// Get or create agent session
const getAgentSession = (sessionId, agentType, userEmail) => {
  const key = `${sessionId}:${agentType}`;
  
  if (!agentSessions.has(key)) {
    const config = AGENT_CONFIGS[agentType];
    if (!config) throw new Error(`Unknown agent type: ${agentType}`);
    
    const model = genAI.getGenerativeModel({ model: config.model });
    
    agentSessions.set(key, {
      model,
      config,
      history: [],
      email: getAgentEmail(userEmail, agentType),
      createdAt: new Date().toISOString(),
    });
  }
  
  return agentSessions.get(key);
};

// ───────────────────────────────────────────────────────────────
// ROUTES
// ───────────────────────────────────────────────────────────────

// Get all agent configurations
router.get('/config', (req, res) => {
  res.json({
    agents: Object.entries(AGENT_CONFIGS).map(([id, config]) => ({
      id,
      name: config.name,
      fullName: config.fullName,
      capabilities: config.systemPrompt.split('You excel at:')[1]?.split('\n').filter(l => l.trim().startsWith('-')).map(l => l.trim().slice(2)) || [],
    })),
    timestamp: new Date().toISOString(),
  });
});

// Get specific agent details
router.get('/:agentType/config', (req, res) => {
  const { agentType } = req.params;
  const config = AGENT_CONFIGS[agentType];
  
  if (!config) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  res.json({
    id: agentType,
    ...config,
    systemPrompt: undefined, // Don't expose full prompt
    capabilities: config.systemPrompt.split('You excel at:')[1]?.split('\n').filter(l => l.trim().startsWith('-')).map(l => l.trim().slice(2)) || [],
  });
});

// Chat with specific agent
router.post('/:agentType/chat', async (req, res) => {
  if (!genAI) {
    return res.status(503).json({ error: 'Gemini API not configured' });
  }
  
  const { agentType } = req.params;
  const { message, sessionId, userEmail, context } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  
  try {
    const session = getAgentSession(sessionId || 'default', agentType, userEmail);
    
    // Build conversation history
    const chatHistory = session.history.map(h => ({
      role: h.role,
      parts: [{ text: h.content }],
    }));
    
    // Add context if provided
    let contextualMessage = message;
    if (context) {
      contextualMessage = `[Business Context: ${JSON.stringify(context)}]\n\n${message}`;
    }
    
    // Start chat with system prompt
    const chat = session.model.startChat({
      history: [
        { role: 'user', parts: [{ text: session.config.systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will act as your ' + session.config.fullName + ' advisor.' }] },
        ...chatHistory,
      ],
    });
    
    // Send message
    const result = await chat.sendMessage(contextualMessage);
    const response = result.response.text();
    
    // Update history
    session.history.push(
      { role: 'user', content: message, timestamp: new Date().toISOString() },
      { role: 'model', content: response, timestamp: new Date().toISOString() }
    );
    
    // Keep only last 20 messages
    if (session.history.length > 20) {
      session.history = session.history.slice(-20);
    }
    
    res.json({
      response,
      agent: {
        type: agentType,
        name: session.config.name,
        email: session.email,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`[Agent ${agentType}] Error:`, error);
    res.status(500).json({ 
      error: 'Failed to get agent response',
      details: error.message 
    });
  }
});

// Multi-agent collaboration
router.post('/collaborate', async (req, res) => {
  if (!genAI) {
    return res.status(503).json({ error: 'Gemini API not configured' });
  }
  
  const { topic, agents, userEmail, context } = req.body;
  
  if (!topic || !agents || !Array.isArray(agents)) {
    return res.status(400).json({ error: 'Topic and agents array required' });
  }
  
  try {
    // Use Pro model for collaboration
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro-preview-05-06' });
    
    // Build collaborative prompt
    const agentDescriptions = agents.map(a => {
      const config = AGENT_CONFIGS[a];
      return `- ${config?.fullName || a}: ${config?.systemPrompt.split('You excel at:')[1]?.split('\n')[0]?.trim() || 'Strategic advisor'}`;
    }).join('\n');
    
    const prompt = `You are facilitating a C-Suite executive meeting for a startup.

PARTICIPANTS:
${agentDescriptions}

BUSINESS CONTEXT:
${JSON.stringify(context, null, 2)}

TOPIC FOR DISCUSSION:
${topic}

Provide a collaborative response where each executive contributes their expertise:
1. Start with a strategic overview (CEO perspective)
2. Include financial implications (CFO perspective)
3. Address sales/revenue impact (CSO perspective)
4. Cover marketing angles (CMO perspective)

Format the response as a discussion with clear sections for each executive's input.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Parse response into agent contributions (simplified)
    const contributions = agents.map(agent => ({
      agent,
      email: getAgentEmail(userEmail, agent),
      response: response, // In production, parse individual responses
    }));
    
    res.json({
      topic,
      summary: response,
      contributions,
      participants: agents.map(a => ({
        type: a,
        name: AGENT_CONFIGS[a]?.name,
        email: getAgentEmail(userEmail, a),
      })),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Collaboration] Error:', error);
    res.status(500).json({ 
      error: 'Failed to generate collaboration',
      details: error.message 
    });
  }
});

// Get agent emails for user
router.post('/emails', (req, res) => {
  const { userEmail, agents } = req.body;
  
  if (!userEmail) {
    return res.status(400).json({ error: 'User email is required' });
  }
  
  const agentTypes = agents || Object.keys(AGENT_CONFIGS);
  const emails = {};
  
  agentTypes.forEach(agentType => {
    emails[agentType] = getAgentEmail(userEmail, agentType);
  });
  
  res.json({ userEmail, emails });
});

// Get agent session history
router.get('/:agentType/history', (req, res) => {
  const { agentType } = req.params;
  const { sessionId = 'default' } = req.query;
  
  const key = `${sessionId}:${agentType}`;
  const session = agentSessions.get(key);
  
  if (!session) {
    return res.json({ history: [] });
  }
  
  res.json({
    history: session.history,
    agent: {
      type: agentType,
      name: session.config.name,
      email: session.email,
    },
  });
});

// Clear agent session
router.delete('/:agentType/session', (req, res) => {
  const { agentType } = req.params;
  const { sessionId = 'default' } = req.query;
  
  const key = `${sessionId}:${agentType}`;
  agentSessions.delete(key);
  
  res.json({ message: 'Session cleared', agentType, sessionId });
});

export default router;
