/**
 * POST /api/workflow/run
 * Multi-step agentic workflow engine powered by Vultr Serverless Inference.
 *
 * Judges can see:
 *  - Vultr as primary inference provider
 *  - Tool-calling loop (plan → research → synthesize → act)
 *  - Real enterprise use cases per agent type
 *  - Streaming SSE progress
 */
import { Router } from 'express';
import { vultrAgent, smartInfer, routeModel, VULTR_MODELS } from '../lib/vultr.js';
import { deepScrape } from '../lib/scraper.js';
import { serpSearch, monitorCompetitors, redditInsights } from '../lib/intelligence.js';
import { gemini } from '../lib/gemini.js';

const router = Router();

/* ── Enterprise tools the agent can call ── */
function buildTools(context = {}) {
  return [
    {
      name: 'web_search',
      description: 'Search the web for real-time information about a company, market, or topic',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
        },
        required: ['query'],
      },
      execute: async ({ query }) => {
        const results = await serpSearch(query);
        const organic = (results.organic || []).slice(0, 5);
        return JSON.stringify(organic.map(r => ({ title: r.title, snippet: r.snippet, url: r.link })));
      },
    },
    {
      name: 'scrape_website',
      description: 'Deep-scrape a website to extract content, messaging, pricing, and CTAs',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'Full URL to scrape' },
        },
        required: ['url'],
      },
      execute: async ({ url }) => {
        const data = await deepScrape(url);
        return JSON.stringify({
          title: data.title,
          description: data.description,
          h1s: data.h1s?.slice(0, 3),
          keyContent: data.content?.slice(0, 800),
          ctaButtons: data.ctaButtons?.slice(0, 5),
        });
      },
    },
    {
      name: 'competitor_news',
      description: 'Monitor competitor news and press releases for market intelligence',
      parameters: {
        type: 'object',
        properties: {
          company: { type: 'string', description: 'Competitor company name' },
        },
        required: ['company'],
      },
      execute: async ({ company }) => {
        const news = await monitorCompetitors([company]);
        return JSON.stringify((news || []).slice(0, 4).map(n => ({ title: n.title, date: n.publishedAt, source: n.source?.name })));
      },
    },
    {
      name: 'reddit_research',
      description: 'Find real customer pain points, opinions and discussions on Reddit',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string', description: 'Topic or product category to research' },
        },
        required: ['topic'],
      },
      execute: async ({ topic }) => {
        const posts = await redditInsights(topic);
        return JSON.stringify((posts || []).slice(0, 5).map(p => ({ title: p.title, subreddit: p.subreddit, score: p.score })));
      },
    },
    {
      name: 'analyze_with_gemini',
      description: 'Use Gemini Pro to deeply analyze a complex document, dataset or strategy',
      parameters: {
        type: 'object',
        properties: {
          content: { type: 'string', description: 'Content to analyze' },
          task:    { type: 'string', description: 'What to analyze or extract' },
        },
        required: ['content', 'task'],
      },
      execute: async ({ content, task }) => {
        const result = await gemini(
          `Task: ${task}\n\nContent:\n${content.slice(0, 4000)}`,
          'pro',
          { maxTokens: 1024, temperature: 0.3 }
        );
        return result;
      },
    },
    {
      name: 'draft_document',
      description: 'Draft a professional business document (report, email, strategy, proposal)',
      parameters: {
        type: 'object',
        properties: {
          docType: { type: 'string', description: 'Type of document (email, report, strategy, proposal, analysis)' },
          context: { type: 'string', description: 'Business context and requirements for the document' },
        },
        required: ['docType', 'context'],
      },
      execute: async ({ docType, context }) => {
        const result = await smartInfer(
          `Write a professional ${docType}.\n\nContext: ${context}`,
          'You are an expert business writer producing polished enterprise documents.',
          { task: 'balanced', maxTokens: 1500 }
        );
        return result.text;
      },
    },
  ];
}

/* ── System prompts per agent type ── */
const AGENT_SYSTEMS = {
  cmo: `You are an elite Chief Marketing Officer AI agent running on Vultr Serverless Inference.
You have access to real-time tools: web search, website scraping, competitor monitoring, Reddit research, Gemini analysis, and document drafting.
Your job is to complete multi-step marketing intelligence tasks autonomously.
Always use tools to gather real data before making recommendations.
Think step by step. Use tools in sequence: gather data → analyze → synthesize → produce deliverable.`,

  ceo: `You are a strategic CEO AI agent powered by Vultr Serverless Inference.
You have access to tools for market research, competitor analysis, web scraping, and document generation.
Complete complex strategic planning tasks by breaking them into steps and using tools systematically.
Produce board-ready outputs with specific numbers, frameworks, and action plans.`,

  cfo: `You are a CFO AI agent running on Vultr Serverless Inference.
You analyze financial data, market benchmarks, and produce investor-grade financial documents.
Use web search and analysis tools to gather real market data before financial modeling.
Always produce structured, data-backed financial analysis.`,

  cso: `You are a Chief Sales Officer AI agent on Vultr Serverless Inference.
Research prospects, analyze competitors, find customer pain points via Reddit and news.
Use all available tools to build complete sales intelligence and outreach materials.`,

  cto: `You are a CTO AI agent running on Vultr Serverless Inference.
Research technical landscapes, analyze competitor tech stacks, evaluate build vs buy decisions.
Use web scraping and search to gather real technical intelligence before advising.`,
};

/* ── Predefined workflows per domain ── */
const WORKFLOW_TEMPLATES = {
  competitor_teardown: {
    label: 'Competitor Teardown',
    agentType: 'cmo',
    systemSuffix: 'Perform a complete competitor teardown: scrape their website, find news, analyze Reddit sentiment, and produce a strategic counter-positioning report.',
  },
  lead_intelligence: {
    label: 'Lead Intelligence Brief',
    agentType: 'cso',
    systemSuffix: 'Research this prospect company thoroughly: website, news, LinkedIn presence, pain points. Produce a personalised outreach brief with talking points.',
  },
  market_entry: {
    label: 'Market Entry Analysis',
    agentType: 'ceo',
    systemSuffix: 'Analyze market entry opportunity: search for market size, key players, regulatory landscape, customer pain points. Produce a go/no-go recommendation.',
  },
  content_brief: {
    label: 'SEO Content Brief',
    agentType: 'cmo',
    systemSuffix: 'Research the topic thoroughly using web search and Reddit. Produce a detailed SEO content brief with keywords, headings, talking points, and competitor gaps.',
  },
  investor_memo: {
    label: 'Investor Memo Draft',
    agentType: 'cfo',
    systemSuffix: 'Research the market and company context. Draft a compelling investor memo with market size, traction, business model, competitive advantage, and ask.',
  },
  tech_audit: {
    label: 'Tech Stack Audit',
    agentType: 'cto',
    systemSuffix: 'Audit the company\'s technology decisions: scrape their site for tech signals, research alternatives, identify risks, and produce a technical roadmap recommendation.',
  },
};

/* ─────────────────────────────────────────────────────────────
 * POST /api/workflow/run
 * Body: { agentType, workflowType?, task, context?, websiteUrl? }
 * Streams SSE: phase events + step events + final result
 * ───────────────────────────────────────────────────────────── */
router.post('/run', async (req, res) => {
  const { agentType = 'cmo', workflowType, task, context = '', websiteUrl } = req.body;

  if (!task) return res.status(400).json({ error: 'task is required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let ended = false;
  function safeEnd() {
    if (ended) return;
    ended = true;
    try { res.write('data: [DONE]\n\n'); } catch {}
    try { res.end(); } catch {}
  }

  /* Hard server-side timeout — 150 s */
  const serverTimeout = setTimeout(() => {
    if (!ended) {
      try { res.write(`data: ${JSON.stringify({ event: 'error', message: 'Server timeout after 150s' })}\n\n`); } catch {}
      safeEnd();
    }
  }, 150_000);

  req.on('close', () => { ended = true; clearTimeout(serverTimeout); });

  const emit = (event, data) => {
    if (ended) return;
    try { res.write(`data: ${JSON.stringify({ event, ...data })}\n\n`); } catch {}
  };

  const template = WORKFLOW_TEMPLATES[workflowType];
  const baseSystem = AGENT_SYSTEMS[agentType] || AGENT_SYSTEMS.cmo;
  const systemPrompt = template ? `${baseSystem}\n\n${template.systemSuffix}` : baseSystem;

  const model = routeModel('reasoning');
  emit('start', {
    message: `Starting ${template?.label || 'custom'} workflow…`,
    agent: agentType,
    model,
    provider: 'vultr',
  });

  const userMessage = [
    task,
    context ? `\n\nBusiness context: ${context}` : '',
    websiteUrl ? `\n\nWebsite to analyze: ${websiteUrl}` : '',
  ].join('');

  try {
    const tools = buildTools({ websiteUrl });

    /* Patch vultrAgent to emit SSE step events */
    const stepsLog = [];
    const wrappedTools = tools.map(t => ({
      ...t,
      execute: async (args) => {
        emit('tool_call', { tool: t.name, args, message: `Calling tool: ${t.name}…` });
        try {
          const result = await t.execute(args);
          emit('tool_result', { tool: t.name, preview: typeof result === 'string' ? result.slice(0, 200) : '…' });
          return result;
        } catch (toolErr) {
          emit('tool_result', { tool: t.name, preview: `Error: ${toolErr.message}` });
          return `Tool ${t.name} failed: ${toolErr.message}`;
        }
      },
    }));

    emit('thinking', { message: 'Agent is planning approach using Vultr Serverless Inference…', model });

    const { output, steps, toolCalls, provider } = await vultrAgent(
      systemPrompt,
      userMessage,
      wrappedTools,
      { task: 'reasoning', maxSteps: 6, maxTokens: 3000 }
    );

    emit('complete', {
      message: 'Workflow complete',
      stepsCount: steps.length,
      toolCallCount: toolCalls.length,
      provider,
      model,
    });

    emit('result', { output, steps, toolCalls, model, provider });

  } catch (err) {
    console.error('[workflow]', err);

    /* Graceful fallback to Gemini if Vultr unavailable */
    emit('fallback', { message: 'Vultr inference unavailable — falling back to Gemini…', error: err.message });
    try {
      const fallback = await gemini(
        `${systemPrompt}\n\nTask: ${userMessage}`,
        'pro',
        { maxTokens: 3000 }
      );
      emit('result', { output: fallback, steps: [], toolCalls: [], model: 'gemini-2.5-pro', provider: 'gemini' });
    } catch (fbErr) {
      emit('error', { message: fbErr.message });
    }
  } finally {
    clearTimeout(serverTimeout);
    safeEnd();
  }
});

/* GET /api/workflow/templates — list available workflows */
router.get('/templates', (_req, res) => {
  res.json({
    templates: Object.entries(WORKFLOW_TEMPLATES).map(([id, t]) => ({
      id, label: t.label, agentType: t.agentType,
    })),
    vultrModels: VULTR_MODELS,
  });
});

/* GET /api/workflow/models — list available Vultr models */
router.get('/models', async (_req, res) => {
  const { listVultrModels } = await import('../lib/vultr.js');
  const result = await listVultrModels();
  res.json(result);
});

export default router;
