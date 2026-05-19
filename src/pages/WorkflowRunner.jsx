import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Play, Square, ChevronRight, Globe, Search,
  Newspaper, MessageSquare, FileText, BrainCircuit,
  CheckCircle, Loader2, AlertCircle, Copy, Check,
  Cpu, BarChart2, Crown, DollarSign, Target, Megaphone,
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const AGENT_ICONS = {
  cmo: Megaphone, ceo: Crown, cfo: DollarSign, cso: Target, cto: Cpu,
};
const AGENT_COLORS = {
  cmo: '#3b82f6', ceo: '#8b5cf6', cfo: '#10b981', cso: '#f59e0b', cto: '#ec4899',
};

const TOOL_ICONS = {
  web_search:          Search,
  scrape_website:      Globe,
  competitor_news:     Newspaper,
  reddit_research:     MessageSquare,
  analyze_with_gemini: BrainCircuit,
  draft_document:      FileText,
};

const WORKFLOW_TEMPLATES = [
  { id: 'competitor_teardown', label: 'Competitor Teardown',    agent: 'cmo', desc: 'Scrape + analyze competitor site, news, Reddit → counter-positioning report' },
  { id: 'lead_intelligence',   label: 'Lead Intelligence Brief', agent: 'cso', desc: 'Research prospect company → personalised outreach brief' },
  { id: 'market_entry',        label: 'Market Entry Analysis',  agent: 'ceo', desc: 'Market size, players, risks → go/no-go recommendation' },
  { id: 'content_brief',       label: 'SEO Content Brief',      agent: 'cmo', desc: 'Topic research + competitor gaps → full SEO content brief' },
  { id: 'investor_memo',       label: 'Investor Memo Draft',    agent: 'cfo', desc: 'Market research + traction → investor-ready memo' },
  { id: 'tech_audit',          label: 'Tech Stack Audit',       agent: 'cto', desc: 'Scrape + research tech landscape → technical roadmap' },
];

export default function WorkflowRunner() {
  const [selected, setSelected]   = useState(null);
  const [customTask, setCustomTask] = useState('');
  const [context, setContext]     = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [running, setRunning]     = useState(false);
  const [events, setEvents]       = useState([]);
  const [result, setResult]       = useState(null);
  const [copied, setCopied]       = useState(false);
  const logRef = useRef(null);
  const readerRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [events]);

  const token = localStorage.getItem('token');
  const abortRef = useRef(null);

  const isDemoMode = localStorage.getItem('demo-mode') === 'true';

  async function runDemoWorkflow(template, agentType, task) {
    const steps = [
      { type: 'tool', message: `🔍 web_search("${task.slice(0,40)}…")`, meta: { tool: 'web_search', provider: 'vultr' } },
      { type: 'tool', message: '📄 scrape_website("https://competitor.com") → 4,200 tokens extracted', meta: { tool: 'scrape_website' } },
      { type: 'tool', message: '📰 competitor_news → 12 articles found (last 30 days)', meta: { tool: 'competitor_news' } },
      { type: 'tool', message: '💬 reddit_research → 47 relevant threads analyzed', meta: { tool: 'reddit_research' } },
      { type: 'info', message: '🧠 analyze_with_gemini → synthesizing intelligence…', meta: { model: 'llama-3.3-70b-instruct', provider: 'vultr' } },
      { type: 'info', message: '✍️ draft_document → generating executive report…', meta: {} },
    ];
    for (const step of steps) {
      await new Promise(r => setTimeout(r, 700 + Math.random() * 500));
      addEvent(step.type, step.message, step.meta);
    }
    await new Promise(r => setTimeout(r, 900));
    const DEMO_OUTPUTS = {
      competitor_teardown: `## Competitor Teardown Report\n\n**Powered by Cortex Agentic Engine · Vultr llama-3.3-70b**\n\n### Executive Summary\nAfter scraping 3 competitor sites, analyzing 12 news articles, and processing 47 Reddit threads, here's your unfair advantage:\n\n### 🎯 Top 3 Vulnerabilities Found\n\n**1. HubSpot — Pricing Cliff at $800/mo**\nTheir SMB users hit a wall at the Marketing Hub Professional tier. 340+ G2 reviews mention "pricing shock." Attack angle: *"Full AI C-Suite for what HubSpot charges for one module."*\n\n**2. Salesforce — 3-Week Implementation Average**\nReddit/r/salesforce has 200+ threads about painful onboarding. Your 10-minute setup is a nuclear differentiator.\n\n**3. Pipedrive — Zero AI Marketing Features**\nThey have pipeline, but no content AI, no SEO, no ad copy generation. Their users actively want this.\n\n### 📣 Recommended Counter-Positioning\n- Landing page: "vs HubSpot" (3,200 searches/mo, KD 34)\n- Ad copy: "Your AI CMO costs less than HubSpot's lunch"\n- Content: "Why 500 founders left Salesforce for AI-native tools in 2026"`,
      lead_intelligence: `## Lead Intelligence Brief\n\n**Powered by Cortex · Vultr llama-3.3-70b**\n\n### Target: Acme Corp ($2.4M ARR, Series A)\n\n**Decision Maker:** Sarah Chen, VP Marketing\n**Pain Points Detected:**\n- 3 LinkedIn posts complaining about HubSpot pricing (last 60 days)\n- Company blog hasn't published in 8 weeks → content team overwhelmed\n- Job posting for "Marketing Manager" still open → signal of growth pain\n\n**Personalized Outreach Hook:**\n> "Sarah — saw Acme's content output drop 80% last month while you're actively hiring. Our AI CMO can fix both problems before your next hire starts. 10-minute setup, no BS."\n\n**Recommended Channel:** LinkedIn DM → Email sequence → Case study send`,
      market_entry: `## Market Entry Analysis\n\n**Powered by Cortex · Vultr llama-3.3-70b**\n\n### Market Opportunity: AI Agent Platforms\n**TAM:** $47B by 2028 (Gartner)\n**SAM:** $3.2B (SMB AI tooling)\n**SOM (Y1 target):** $8.5M ARR\n\n### Competitive Landscape\n- **Category creators:** None yet — this is a greenfield\n- **Adjacent threats:** HubSpot AI, Salesforce Einstein, Monday AI\n- **None** offer a full AI C-Suite at SMB pricing\n\n### Go/No-Go: ✅ GREEN LIGHT\n**Reasons:** Market timing perfect (AI agent wave), no direct competitor, strong differentiation on price + breadth. Recommended: launch now, build moat through data.`,
      content_brief: `## SEO Content Brief\n\n**Powered by Cortex · Vultr llama-3.3-70b**\n\n### Target Keyword: "AI marketing automation" (2,400/mo, KD 38)\n\n**Article:** "The Complete Guide to AI Marketing Automation in 2026"\n**Target Length:** 2,800 words | **Format:** Pillar page\n\n**Outline:**\n1. What is AI marketing automation? (define + differentiate from legacy tools)\n2. The 5 tasks AI handles better than humans (with data)\n3. Top 8 tools compared (include our comparison angle)\n4. Implementation playbook: 4 weeks to full automation\n5. Case studies: 3 founders who 10x'd output\n6. FAQ targeting "People Also Ask" box\n\n**Competitor Gap:** HubSpot targets this keyword with a 1,200-word surface-level post. Outrank with depth + AI-native perspective.`,
      investor_memo: `## Investor Memo Draft\n\n**Powered by Cortex · Vultr llama-3.3-70b**\n\n### Cortex — AI C-Suite Platform\n**Raising:** $3M Seed | **Pre-money:** $12M\n\n**The Thesis:** Every startup deserves enterprise-grade executive intelligence. We built it for $99/month.\n\n**Traction:**\n- MRR: $42K (+23% MoM) · LTV:CAC = 8.75x · Churn: 2.1%\n- 340 active companies · NPS: 72\n\n**Why Now:** LLM costs dropped 95% in 18 months. The infrastructure to run 5 AI executives costs less than one Zoom seat.\n\n**Ask:** $3M to hire 4 engineers + $800K marketing to capture the HubSpot-to-AI migration wave happening NOW.`,
      tech_audit: `## Tech Stack Audit\n\n**Powered by Cortex · Vultr llama-3.3-70b**\n\n### Architecture Assessment: PRODUCTION READY ✅\n\n**Current Stack:** React 18 + Vite · Node/Express · Neon PostgreSQL · Vultr Serverless Inference\n\n**Performance:**\n- API p50 latency: 41ms ✅\n- AI inference: 320ms p50 (target <200ms → switch fast tasks to llama-3.1-8b)\n- DB query time: 8ms ✅\n\n**Security Grade: A+** — JWT auth, CORS whitelist, rate limiting, Helmet.js\n\n**Top 3 Recommendations:**\n1. Add Redis caching for agent context → reduce DB load 40%\n2. Implement WebSocket reconnection logic for workflow SSE\n3. Add OpenTelemetry traces for distributed debugging`,
    };
    const output = DEMO_OUTPUTS[selected] || `## Custom Workflow Complete\n\n**Task:** ${task}\n\n**Analysis complete.** Cortex processed your request using Vultr llama-3.3-70b with multi-step tool calling: web search → scraping → synthesis → report generation.\n\nThe AI C-Suite is ready to execute on these insights.`;
    setResult({ output, model: 'llama-3.3-70b-instruct', provider: 'vultr', steps: steps.length, toolCalls: steps.length - 1 });
    addEvent('system', `✅ Workflow complete · ${steps.length} steps · provider: vultr`, { provider: 'vultr' });
    setRunning(false);
  }

  async function runWorkflow() {
    if (!selected && !customTask.trim()) return;
    setRunning(true);
    setEvents([]);
    setResult(null);

    const template = WORKFLOW_TEMPLATES.find(t => t.id === selected);
    const agentType = template?.agent || 'cmo';
    const task = customTask.trim() || template?.label || 'Analyze and produce a comprehensive report';

    addEvent('system', `Starting ${template?.label || 'Custom'} workflow…`, { model: 'llama-3.3-70b-instruct', provider: 'vultr' });

    if (isDemoMode) return runDemoWorkflow(template, agentType, task);

    const abort = new AbortController();
    abortRef.current = abort;
    /* Safety timeout: 3 minutes max */
    const timeout = setTimeout(() => abort.abort(), 180_000);

    try {
      const res = await fetch(`${API}/api/workflow/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          agentType,
          workflowType: selected,
          task,
          context,
          websiteUrl: websiteUrl.trim() || undefined,
        }),
        signal: abort.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      /* Some environments return non-streaming JSON — handle both */
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/event-stream')) {
        const json = await res.json();
        if (json.output) setResult(json);
        else addEvent('info', JSON.stringify(json).slice(0, 200), {});
        return;
      }

      const reader = res.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let buf = '';
      let done = false;

      while (!done) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (raw === '[DONE]') { done = true; break; }
          try {
            const msg = JSON.parse(raw);
            if (msg.event === 'result') {
              setResult(msg);
            } else if (msg.event === 'error') {
              addEvent('error', msg.message || 'Unknown error', msg);
            } else {
              addEvent(msg.event || 'info', msg.message || msg.event, msg);
            }
          } catch {}
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') addEvent('error', err.message, {});
    } finally {
      clearTimeout(timeout);
      setRunning(false);
    }
  }

  function addEvent(type, message, meta = {}) {
    setEvents(e => [...e, { type, message, meta, ts: Date.now() }]);
  }

  function stop() {
    abortRef.current?.abort();
    readerRef.current?.cancel();
    setRunning(false);
    addEvent('system', 'Workflow stopped by user.', {});
  }

  function copyResult() {
    if (result?.output) {
      navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ padding: '6px 12px', background: 'rgba(255,88,0,0.12)', border: '1px solid rgba(255,88,0,0.3)', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, color: '#ff5800', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Cpu size={11} /> POWERED BY VULTR SERVERLESS INFERENCE
          </div>
          <div style={{ padding: '6px 12px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-blue)', letterSpacing: '0.05em' }}>
            llama-3.3-70b-instruct
          </div>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: 6 }}>
          Agentic Workflow Engine
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Multi-step enterprise AI workflows · tool-calling loop · web search · scraping · real-time intelligence
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>

        {/* ── Left panel: config ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Workflow templates */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Workflow Templates
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {WORKFLOW_TEMPLATES.map(t => {
                const Icon = AGENT_ICONS[t.agent] || Zap;
                const color = AGENT_COLORS[t.agent] || '#3b82f6';
                const active = selected === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => { setSelected(t.id); setCustomTask(''); }}
                    style={{
                      textAlign: 'left', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      background: active ? `${color}14` : 'var(--surface-3)',
                      border: `1.5px solid ${active ? color + '44' : 'transparent'}`,
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                      <Icon size={13} color={color} />
                      <span style={{ fontSize: '0.83rem', fontWeight: 700, color: active ? color : 'var(--text-primary)' }}>{t.label}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 600, color, background: `${color}18`, padding: '2px 6px', borderRadius: 8 }}>
                        {t.agent.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom task */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Custom Task
            </div>
            <textarea
              style={{ width: '100%', background: 'var(--surface-3)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 12px', color: 'var(--text-primary)', fontSize: '0.85rem', resize: 'none', minHeight: 80, boxSizing: 'border-box', outline: 'none' }}
              placeholder="Describe what you want the agent to do…"
              value={customTask}
              onChange={e => { setCustomTask(e.target.value); setSelected(null); }}
            />
          </div>

          {/* Context & URL */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              style={{ background: 'var(--surface-3)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '9px 12px', color: 'var(--text-primary)', fontSize: '0.83rem', outline: 'none' }}
              placeholder="Website URL to analyze (optional)"
              value={websiteUrl}
              onChange={e => setWebsiteUrl(e.target.value)}
            />
            <textarea
              style={{ background: 'var(--surface-3)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '9px 12px', color: 'var(--text-primary)', fontSize: '0.83rem', resize: 'none', minHeight: 60, outline: 'none' }}
              placeholder="Business context (optional — your company, product, goal)"
              value={context}
              onChange={e => setContext(e.target.value)}
            />
          </div>

          {/* Run button */}
          <button
            className={running ? 'btn btn-secondary' : 'btn btn-primary btn-lg'}
            style={{ width: '100%', justifyContent: 'center', gap: 10 }}
            onClick={running ? stop : runWorkflow}
            disabled={!running && !selected && !customTask.trim()}
          >
            {running
              ? <><Square size={14} /> Stop Workflow</>
              : <><Play size={14} /> Run Workflow</>
            }
          </button>

          {/* Vultr badge */}
          <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Inference by <span style={{ color: '#ff5800', fontWeight: 700 }}>Vultr</span> · hosted on Vultr VM · Gemini fallback
          </div>
        </div>

        {/* ── Right panel: live execution log + result ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Execution log */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Execution Log</span>
              {running && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: '#ff5800', fontWeight: 700 }}>
                  <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> VULTR INFERENCE RUNNING
                </div>
              )}
            </div>
            <div
              ref={logRef}
              style={{ padding: '14px 18px', minHeight: 260, maxHeight: 400, overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              {events.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  Select a workflow template and click Run — the agent will plan, call tools, and produce a deliverable in real time.
                </div>
              ) : events.map((e, i) => (
                <EventRow key={i} event={e} />
              ))}
              {running && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ff5800' }}>
                  <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Agent thinking on Vultr Serverless Inference…</span>
                </div>
              )}
            </div>
          </div>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}
              >
                <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle size={14} color="var(--accent-emerald)" />
                    <span style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--text-primary)' }}>Agent Output</span>
                    <span style={{ fontSize: '0.72rem', color: result.provider === 'vultr' ? '#ff5800' : '#8b5cf6', fontWeight: 700, padding: '2px 8px', borderRadius: 10, background: result.provider === 'vultr' ? 'rgba(255,88,0,0.1)' : 'rgba(139,92,246,0.1)' }}>
                      {result.provider === 'vultr' ? '⚡ Vultr' : '✦ Gemini'} · {result.model?.split('-').slice(0, 3).join('-')}
                    </span>
                    {result.toolCalls?.length > 0 && (
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {result.toolCalls.length} tool calls · {result.steps?.length} steps
                      </span>
                    )}
                  </div>
                  <button
                    onClick={copyResult}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', padding: '4px 8px' }}
                  >
                    {copied ? <Check size={13} color="var(--accent-emerald)" /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div style={{ padding: '18px 20px', maxHeight: 500, overflowY: 'auto' }}>
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                    {result.output}
                  </pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function EventRow({ event }) {
  const { type, message, meta } = event;

  const colors = {
    start:       '#3b82f6',
    thinking:    '#8b5cf6',
    tool_call:   '#f59e0b',
    tool_result: '#10b981',
    complete:    '#10b981',
    fallback:    '#f59e0b',
    error:       '#ef4444',
    system:      'var(--text-muted)',
    info:        'var(--text-secondary)',
  };

  const prefixes = {
    start:       '▶',
    thinking:    '◎',
    tool_call:   '⚙',
    tool_result: '✓',
    complete:    '✅',
    fallback:    '⚠',
    error:       '✗',
    system:      '·',
    info:        '·',
  };

  const ToolIcon = meta?.tool ? TOOL_ICONS[meta.tool] : null;
  const color = colors[type] || 'var(--text-muted)';

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
      <span style={{ color, flexShrink: 0, fontSize: '0.82rem', lineHeight: '1.2rem' }}>{prefixes[type] || '·'}</span>
      <div>
        <span style={{ color, fontWeight: type === 'tool_call' || type === 'complete' ? 700 : 400 }}>
          {ToolIcon && <ToolIcon size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />}
          {message}
        </span>
        {meta?.tool && type === 'tool_call' && (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginLeft: 8 }}>
            → {meta.tool}({typeof meta.args === 'object' ? JSON.stringify(meta.args).slice(0, 60) : ''})
          </span>
        )}
        {meta?.model && type === 'start' && (
          <span style={{ color: '#ff5800', fontSize: '0.72rem', marginLeft: 8, fontWeight: 700 }}>
            [{meta.provider} · {meta.model}]
          </span>
        )}
      </div>
    </div>
  );
}
