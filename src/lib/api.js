/**
 * CMO.AI Frontend API client
 * Wraps all backend endpoints with typed helpers and error handling.
 */

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/* ── Demo-mode instant fallbacks ─────────────────────────────── */
const DEMO_RESPONSES = {
  '/api/agents/ceo/chat':  { response: "**Strategic Analysis Complete**\n\nBased on your market position, I recommend a three-pronged growth strategy:\n\n**1. Product-Led Growth** — Convert your free tier to a viral engine. Target 15% MoM activation rate.\n\n**2. Content Moat** — Publish 3× weekly on topics competitors ignore. Estimated 40% organic traffic lift in 90 days.\n\n**3. Channel Partnerships** — Integrate with HubSpot & Salesforce marketplaces. Projected 2.4× pipeline acceleration.\n\nNext quarter OKR: $500K ARR → $1.2M ARR. Confidence: 78%. Want me to draft the board deck?", provider: 'gemini' },
  '/api/agents/cfo/chat':  { response: "**Financial Intelligence Report**\n\nCurrent runway: **13 months** at $58K/mo burn.\n\n📊 Key Metrics:\n- MRR: $42K (+23% MoM) ✅\n- CAC: $320 | LTV: $2,800 → LTV:CAC = **8.75x** (excellent)\n- Gross Margin: 84% (SaaS benchmark: 70-80%) ✅\n- Churn: 2.1%/mo (target: <2%) ⚠️\n\n💡 **Recommendation:** Raise a $3M seed round at $12M pre-money. Your metrics justify it. I'll prepare the financial deck with 3-year projections.", provider: 'gemini' },
  '/api/agents/cso/chat':  { response: "**Sales Intelligence Briefing**\n\nPipeline: **$3.1M** across 42 active opportunities.\n\n🔥 **3 Hot Leads requiring immediate action:**\n1. **Acme Corp** ($85K ACV) — Champion is VP Sales, procurement meeting Friday. Send ROI calculator NOW.\n2. **TechFlow Inc** ($120K ACV) — Competitor evaluation ending. Schedule executive call this week.\n3. **DataPulse** ($45K ACV) — Trial ending in 3 days. Offer 2-month extension to close.\n\n📈 Close rate this quarter: 34% (up from 21%). Projected Q2 revenue: $380K.", provider: 'gemini' },
  '/api/agents/cmo/chat':  { response: "**Marketing Intelligence Report**\n\n🎯 **30-Day Content Calendar Generated** — 24 posts across LinkedIn, Twitter, and Blog.\n\n📈 **SEO Opportunity:** 47 high-intent keywords identified. Top 3:\n- 'AI marketing automation' (2,400/mo, KD: 38)\n- 'automated CMO software' (880/mo, KD: 24)\n- 'AI sales pipeline tool' (1,200/mo, KD: 31)\n\n🏆 **Competitor Gap Found:** HubSpot has zero content targeting SMB AI buyers. This is your lane.\n\n**Immediate Action:** Publish 'Why SMBs Need an AI CMO in 2026' — projected 3,200 impressions in 30 days.", provider: 'gemini' },
  '/api/agents/cto/chat':  { response: "**Technical Architecture Briefing**\n\nStack Assessment: **Production-Ready** with 3 optimizations recommended.\n\n⚡ **Performance:**\n- API Gateway: 41ms p50 latency ✅\n- AI Inference: 320ms p50 — switch to llama-3.1-8b for simple tasks to hit <80ms\n- Database: 8ms query time on Neon Postgres ✅\n\n🔒 **Security Grade: A+**\n- JWT auth, CORS whitelist, rate limiting all passing. Input validation: 3 endpoints need work.\n\n🚀 **Top 3 Recommendations:**\n1. Add Redis for session caching — reduce DB load by ~40%\n2. Implement per-user rate limits (currently IP-based)\n3. Add OpenTelemetry tracing for distributed debugging\n\nDeploy frequency: 4.2/day · MTTR: 4 minutes · Test coverage: 74%", provider: 'gemini' },
  '/api/seo/audit':        { issues: [{ type: 'critical', issue: 'Missing meta descriptions on 12 pages', fix: 'Add unique 150-160 char meta descriptions targeting primary keywords' }, { type: 'warning', issue: 'Page speed score: 67/100', fix: 'Compress images, defer non-critical JS — estimated +18 point improvement' }, { type: 'opportunity', issue: 'Zero backlinks from industry publications', fix: 'Target TechCrunch, ProductHunt, and G2 for link building — estimated DA boost from 22→35' }], score: 67, provider: 'gemini' },
  '/api/social/calendar':  { calendar: [{ day: 1, platform: 'LinkedIn', type: 'Thought Leadership', content: '5 ways AI is replacing the traditional CMO (and why that\'s good news for founders) 🧵', hashtags: '#AIMarketing #Startup #GrowthHacking', bestTime: '9:00 AM' }, { day: 3, platform: 'Twitter', type: 'Data Drop', content: 'We analyzed 500 B2B SaaS companies. The ones using AI agents for marketing grew 3.2× faster. Here\'s exactly what they did 👇', hashtags: '#SaaS #AIAgents', bestTime: '11:00 AM' }, { day: 5, platform: 'LinkedIn', type: 'Case Study', content: 'How NovaSpark AI helped a 5-person startup compete against HubSpot — and win 3 enterprise deals.', hashtags: '#CaseStudy #B2BSaaS', bestTime: '8:00 AM' }], provider: 'gemini' },
  '/api/campaign/adcopy':  { variants: [{ headline: 'Your AI CMO Never Sleeps', body: 'While competitors sleep, your AI CMO is auditing their site, finding keyword gaps, and drafting tomorrow\'s campaign. Start free.', cta: 'Get Your AI CMO', score: 94 }, { headline: 'Replace 5 Marketing Hires With One AI Agent', body: 'CEO. CFO. CMO. All working 24/7 for $99/month. Join 2,400+ founders who automated their entire marketing stack.', cta: 'Start Free Trial', score: 91 }, { headline: 'HubSpot Costs $800/mo. We Cost $99.', body: 'And we do more. AI-powered brand audits, SEO strategy, social calendar, email campaigns — all automated.', cta: 'See The Comparison', score: 89 }], provider: 'gemini' },
  '/api/email/sequence':   { sequence: [{ step: 1, sendDelay: 'Immediately', subject: 'Welcome to NovaSpark AI — your first win is 10 minutes away', body: 'Hi {{firstName}},\n\nYour AI CMO just finished analyzing your business. Here\'s what I found in the first 10 minutes:\n\n✅ 3 competitor gaps your rivals haven\'t noticed\n✅ 47 SEO keywords nobody is targeting\n✅ Your top-performing content type for the next 90 days\n\nLog in to see your full strategy →', cta: 'View My Strategy' }, { step: 2, sendDelay: 'Day 3', subject: 'Your competitor just published 4 blog posts. Here\'s your response.', body: 'Hi {{firstName}},\n\nI\'ve been monitoring your competitors 24/7. Here\'s what happened yesterday:\n\n- HubSpot published a guide targeting your top keyword\n- Salesforce launched a new SMB campaign\n- Pipedrive ran 3 A/B test ads on your audience\n\nI\'ve already drafted your response content. Want to review it?', cta: 'See My Counter-Strategy' }], provider: 'gemini' },
  '/api/analytics/insights': { insight: '**Top 3 Actionable Insights:**\n\n1. **Double down on Organic Search** — It drives 37.5% of traffic but 41.5% of leads (highest conversion rate). Increase content velocity from 2×/week to 4×/week. Estimated impact: +65% leads in 90 days.\n\n2. **Email is your hidden weapon** — $1,400 traffic but 56 leads = 4% conversion (vs 2.4% for paid ads). Scale email list aggressively. Every 1,000 new subscribers = ~40 qualified leads.\n\n3. **Conversion bottleneck is mid-funnel** — 3.1% overall CVR is good, but Social Media converts at only 3% despite 25% of traffic. Fix: Add retargeting pixels and improve landing page copy. Estimated lift: +0.8% CVR = +$14K revenue/month.', provider: 'gemini' },
  '/api/competitor/analyze': { response: "**Competitive Gap Analysis Complete**\n\n🎯 **Your #1 Attack Vector: AI-Native Experience**\n\nHubSpot, Salesforce, and Pipedrive are all *retrofitting* AI onto legacy platforms. You're building AI-first. This is your unfair advantage.\n\n**Top 3 Competitor Weaknesses to Exploit:**\n\n1. **HubSpot** — Pricing: Starts free but hits $800+/mo fast. Angle: 'Full AI C-Suite for $99/mo. HubSpot can't say that.'\n2. **Salesforce** — Complexity: 3-week implementation average. Angle: 'From signup to first AI insight in 10 minutes. Not 3 weeks.'\n3. **Pipedrive** — No marketing AI. Angle: 'Pipedrive handles your pipeline. We replace your entire marketing team.'\n\n**Immediate Actions:**\n- Launch a 'vs HubSpot' comparison landing page targeting 3,200/mo searches\n- Run retargeting ads to HubSpot G2 review readers\n- Publish: 'Why SMB founders are switching from Salesforce to AI-native platforms in 2026'", provider: 'gemini' },
  '/api/seo/generate':  { response: "**90-Day SEO Sprint Plan**\n\n📈 **Priority 1 (Days 1-14): Quick Technical Wins**\n- Add meta descriptions to all 12 pages → +18% CTR estimated\n- Fix 3 broken links (301 redirects) → improve crawl budget\n- Add JSON-LD schema for Organization + Product → unlock rich snippets\n\n📝 **Priority 2 (Days 15-45): Content Blitz**\n- Publish 5 pillar pages targeting high-opportunity keywords\n- Top target: 'AI marketing automation' (2,400/mo, KD 38) — write 1,800-word definitive guide\n- Create comparison page: 'Cortex vs HubSpot' — 3,200 searches/mo, low competition\n\n🔗 **Priority 3 (Days 46-90): Authority Building**\n- Submit to 10 SaaS directories (G2, Capterra, ProductHunt, etc.)\n- Guest post on 3 startup blogs (IndieHackers, Indie.vc, SaaStr)\n- Build 50 quality backlinks → DA 22 → 35\n\n**Expected Result: +3,200 organic visits/month by day 90.**", provider: 'gemini' },
  '/api/content/launch': { response: "**Product Launch Kit Generated**\n\n🚀 **Launch Email**\nSubject: We just gave every startup founder an AI C-Suite (and it costs less than lunch)\n\nBody: Today, we're making history. NovaSpark AI is the first platform to give every startup founder — regardless of budget — access to a full AI-powered C-Suite...\n\n**LinkedIn Post**\n🔥 Big news: We just launched NovaSpark AI.\n\nFor the past 6 months, we've been building something we believe will change how startups operate...\n\n3 things that make this different:\n1. Your AI CEO, CFO, CSO, CMO, and CTO — all working 24/7\n2. They know your business, your competitors, your numbers\n3. $99/month. No contracts. Cancel anytime.\n\nLink in comments 👇\n\n**Press Release Hook**\nNovaSpark AI today announced the launch of the world's first AI C-Suite platform, giving startup founders enterprise-grade executive intelligence at a fraction of the cost.", provider: 'gemini' },
  '/api/workflow/run':     null, /* handled by SSE, never falls through */
};

function isDemoMode() { return localStorage.getItem('demo-mode') === 'true'; }

async function demoFallback(path, body) {
  /* Simulate a small network delay for realism */
  await new Promise(r => setTimeout(r, 900 + Math.random() * 600));
  /* Match by path prefix */
  const key = Object.keys(DEMO_RESPONSES).find(k => path.startsWith(k));
  if (key && DEMO_RESPONSES[key]) return DEMO_RESPONSES[key];
  /* Generic agent fallback */
  if (path.includes('/api/agents/')) {
    return { response: `**AI Analysis Complete**\n\nBased on the latest market data and your business profile, here are my top strategic recommendations:\n\n1. **Immediate Priority:** Focus on your highest-converting channel and double the investment there.\n2. **90-Day Goal:** Implement the content calendar I've prepared — 24 posts targeting your competitor gaps.\n3. **Key Metric to Watch:** CAC payback period. Currently at 3.2 months — target is under 2 months.\n\nShall I draft a detailed action plan?`, provider: 'demo' };
  }
  return { content: 'Demo response — connect backend for live AI generation.', provider: 'demo' };
}

function authHeaders(extra = {}) {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function post(path, body) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method:  'POST',
      headers: authHeaders(),
      body:    JSON.stringify(body),
    });
    if (!res.ok) {
      /* In demo mode, silently fall back to canned responses on any error */
      if (isDemoMode()) return demoFallback(path, body);
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  } catch (err) {
    if (isDemoMode() && (err.name === 'TypeError' || err.message.includes('fetch'))) {
      return demoFallback(path, body);
    }
    throw err;
  }
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ── Audit / Onboarding ── */
export const audit = {
  run: (data) => post('/api/audit', data),
};

/* ── Brand ── */
export const brand = {
  analyze: (data) => post('/api/brand/analyze', data),
  voice:   (data) => post('/api/brand/voice', data),
};

/* ── Content ── */
export const content = {
  generate:  (data) => post('/api/content/generate', data),
  ideas:     (data) => post('/api/content/ideas', data),
  repurpose: (data) => post('/api/content/repurpose', data),

  /** Streaming generate — returns an async generator of text chunks */
  async *generateStream(data) {
    const res = await fetch(`${BASE}/api/content/generate`, {
      method:  'POST',
      headers: authHeaders(),
      body:    JSON.stringify({ ...data, stream: true }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const dec    = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const raw = line.slice(6).trim();
          if (raw === '[DONE]') return;
          try {
            const { chunk } = JSON.parse(raw);
            if (chunk) yield chunk;
          } catch {}
        }
      }
    }
  },
};

/* ── SEO ── */
export const seo = {
  keywords: (data) => post('/api/seo/keywords', data),
  audit:    (data) => post('/api/seo/audit', data),
  strategy: (data) => post('/api/seo/strategy', data),
};

/* ── Social ── */
export const social = {
  calendar: (data) => post('/api/social/calendar', data),
  post:     (data) => post('/api/social/post', data),
};

/* ── Email ── */
export const email = {
  sequence: (data) => post('/api/email/sequence', data),
  single:   (data) => post('/api/email/single', data),
  subject:  (data) => post('/api/email/subject', data),
};

/* ── Campaign ── */
export const campaign = {
  adCopy:   (data) => post('/api/campaign/adcopy', data),
  ab:       (data) => post('/api/campaign/ab', data),
  strategy: (data) => post('/api/campaign/strategy', data),
};

/* ── Analytics ── */
export const analytics = {
  report:   (data) => post('/api/analytics/report', data),
  insights: (data) => post('/api/analytics/insights', data),
};

/* ── Voice ── */
export const voice = {
  token:   ()     => get('/api/voice/token'),
  command: (data) => post('/api/voice/command', data),
};

/* ── Competitors ── */
export const competitors = {
  analyze: (data) => post('/api/competitors/analyze', data),
  monitor: (data) => post('/api/competitors/monitor', data),
};

/* ── Agents ── */
export const agents = {
  chat:        (type, data) => post(`/api/agents/${type}/chat`, data),
  collaborate: (data)       => post('/api/agents/collaborate', data),
  config:      ()           => get('/api/agents/config'),
};

/* ── Workflow ── */
export const workflow = {
  templates: () => get('/api/workflow/templates'),
};

/* ── Health ── */
export const health = () => get('/health');

export default { audit, brand, content, seo, social, email, campaign, analytics, voice, competitors, agents, workflow, health };
