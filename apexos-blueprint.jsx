import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Layout, 
  Map,
  Mail, 
  Bot, 
  Code2, 
  Link2, 
  Database, 
  Monitor, 
  Cpu, 
  Rocket, 
  ChevronRight, 
  ChevronDown, 
  Activity, 
  DollarSign,
  Briefcase,
  Megaphone,
  CheckCircle2,
  Users,
  Building2,
  Lightbulb,
  FileText,
  Zap,
  HardDrive,
  BarChart4
} from "lucide-react";

// ─── CONFIG & STYLES ────────────────────────────────────────────────────────

const colors = {
  bg: "#F8FAFC", // slate-50
  surface: "#FFFFFF",
  surfaceHover: "#F1F5F9", // slate-100
  border: "#E2E8F0", // slate-200
  borderHover: "#CBD5E1", // slate-300
  text: "#0F172A", // slate-900
  muted: "#64748B", // slate-500
  accent: "#0EA5E9", // sky-500
  accentLight: "#E0F2FE", // sky-100
  accentMuted: "#38BDF8", // sky-400
  
  // Roles / specific colors
  ceo: "#0EA5E9", // sky
  coo: "#3B82F6", // blue
  cfo: "#10B981", // emerald
  cmo: "#8B5CF6", // violet
  cto: "#F43F5E", // rose
  analytics: "#F59E0B", // amber
};

const shadows = {
  sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  DEFAULT: "0 4px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px -2px rgba(0, 0, 0, 0.03)",
  md: "0 10px 15px -3px rgba(0, 0, 0, 0.03), 0 4px 6px -4px rgba(0, 0, 0, 0.03)",
  lg: "0 20px 25px -5px rgba(0, 0, 0, 0.03), 0 8px 10px -6px rgba(0, 0, 0, 0.03)",
  glow: "0 0 20px rgba(14, 165, 233, 0.15)",
};

const sections = [
  { id: "overview", label: "Overview", icon: Layout },
  { id: "onboarding-flow", label: "Onboarding Flow", icon: Map },
  { id: "email-system", label: "Email System", icon: Mail },
  { id: "agent-architecture", label: "Agent Architecture", icon: Bot },
  { id: "api-reference", label: "API Reference", icon: Code2 },
  { id: "integrations", label: "Integrations & Addons", icon: Link2 },
  { id: "database-schema", label: "Database Schema", icon: Database },
  { id: "ui-screens", label: "UI Screens", icon: Monitor },
  { id: "tech-stack", label: "Tech Stack", icon: Cpu },
  { id: "deployment", label: "Deployment", icon: Rocket },
];

// ─── REUSABLE COMPONENTS ────────────────────────────────────────────────────

function Tag({ color = colors.accent, bg, children, icon: Icon }) {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "4px 12px",
      borderRadius: 9999,
      fontSize: 12,
      fontFamily: "'Inter', sans-serif",
      fontWeight: 600,
      background: bg || `${color}15`,
      color,
      border: `1px solid ${color}30`,
    }}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

function Code({ children, dark = true }) {
  return (
    <div style={{
      background: dark ? "#0F172A" : "#F1F5F9", // slate-900 or slate-100
      border: `1px solid ${dark ? "#1E293B" : colors.border}`,
      borderRadius: 16,
      overflow: "hidden",
      margin: "16px 0",
      boxShadow: shadows.sm,
    }}>
      {dark && (
        <div style={{
          display: "flex", gap: 6, padding: "12px 16px",
          borderBottom: "1px solid #1E293B",
          background: "#0B1120"
        }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#10B981" }} />
        </div>
      )}
      <pre style={{
        padding: "20px",
        overflowX: "auto",
        fontSize: 13,
        lineHeight: 1.6,
        fontFamily: "'JetBrains Mono', monospace",
        color: dark ? "#E2E8F0" : "#334155",
        margin: 0,
      }}><code>{children}</code></pre>
    </div>
  );
}

function SectionTitle({ label, title, sub }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{ marginBottom: 48 }}
    >
      <div style={{ 
        fontFamily: "'Inter', sans-serif", 
        fontSize: 12, 
        color: colors.accent, 
        fontWeight: 700, 
        letterSpacing: "0.1em", 
        textTransform: "uppercase",
        marginBottom: 12,
        display: "flex",
        alignItems: "center",
        gap: 8
      }}>
        <div style={{ width: 24, height: 2, background: colors.accent, borderRadius: 2 }} />
        {label}
      </div>
      <h2 style={{ 
        fontFamily: "'Inter', sans-serif", 
        fontSize: 40, 
        color: colors.text, 
        fontWeight: 800, 
        letterSpacing: "-0.03em",
        margin: 0, 
        lineHeight: 1.1 
      }}>{title}</h2>
      {sub && <p style={{ 
        color: colors.muted, 
        marginTop: 16, 
        fontSize: 18, 
        lineHeight: 1.6, 
        maxWidth: 700 
      }}>{sub}</p>}
    </motion.div>
  );
}

function Card({ children, style = {}, noPadding = false, hover = false }) {
  return (
    <motion.div 
      whileHover={hover ? { y: -4, boxShadow: shadows.md } : {}}
      transition={{ duration: 0.2 }}
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        padding: noPadding ? 0 : "28px 32px",
        marginBottom: 20,
        boxShadow: shadows.DEFAULT,
        ...style
      }}
    >
      {children}
    </motion.div>
  );
}

function Step({ n, title, children }) {
  return (
    <div style={{ display: "flex", gap: 24, marginBottom: 40 }}>
      <div style={{
        flexShrink: 0,
        width: 48, height: 48,
        borderRadius: 16,
        background: colors.accentLight,
        color: colors.accent,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        fontSize: 16, fontWeight: 800,
        boxShadow: shadows.sm,
      }}>{n}</div>
      <div style={{ flex: 1, paddingTop: 4 }}>
        <div style={{ 
          fontSize: 20, 
          fontWeight: 700, 
          color: colors.text, 
          marginBottom: 12, 
          letterSpacing: "-0.01em" 
        }}>{title}</div>
        <div style={{ color: colors.muted, fontSize: 15, lineHeight: 1.7 }}>{children}</div>
      </div>
    </div>
  );
}

function ApiBlock({ method, endpoint, desc, body, response }) {
  const methodColor = {
    GET: colors.cfo,
    POST: colors.coo,
    PUT: colors.cmo,
    DELETE: colors.cto,
    PATCH: colors.analytics,
  }[method] || colors.accent;

  return (
    <Card hover style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
        <span style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 12, fontWeight: 800,
          color: methodColor,
          background: `${methodColor}15`,
          padding: "6px 12px", borderRadius: 8,
          letterSpacing: "0.05em",
        }}>{method}</span>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, color: colors.text, fontWeight: 600 }}>{endpoint}</span>
      </div>
      <p style={{ color: colors.muted, fontSize: 15, marginBottom: 16, lineHeight: 1.6 }}>{desc}</p>
      
      {body && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: colors.muted, fontWeight: 600, marginBottom: 8, letterSpacing: "0.05em" }}>REQUEST BODY</div>
          <Code>{body}</Code>
        </div>
      )}
      {response && (
        <div>
          <div style={{ fontSize: 12, color: colors.muted, fontWeight: 600, marginBottom: 8, letterSpacing: "0.05em" }}>RESPONSE</div>
          <Code>{response}</Code>
        </div>
      )}
    </Card>
  );
}

function IntegrationCard({ name, category, icon: Icon, endpoints, setupSteps }) {
  const [open, setOpen] = useState(false);
  return (
    <Card hover style={{ cursor: "pointer", padding: "20px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }} onClick={() => setOpen(!open)}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: colors.surfaceHover,
            border: `1px solid ${colors.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: colors.text,
          }}>
            <Icon size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: colors.text, fontSize: 16, marginBottom: 4 }}>{name}</div>
            <div style={{ fontSize: 13, color: colors.muted, fontWeight: 500 }}>{category}</div>
          </div>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={20} color={colors.muted} />
        </motion.div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ marginTop: 24, borderTop: `1px solid ${colors.border}`, paddingTop: 24 }}>
              {endpoints && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: colors.muted, fontWeight: 600, marginBottom: 12, letterSpacing: "0.05em" }}>API ENDPOINTS USED</div>
                  {endpoints.map((e, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: colors.coo, marginBottom: 8 }}>
                      <ChevronRight size={14} /> {e}
                    </div>
                  ))}
                </div>
              )}
              {setupSteps && (
                <div>
                  <div style={{ fontSize: 12, color: colors.muted, fontWeight: 600, marginBottom: 12, letterSpacing: "0.05em" }}>SETUP FLOW</div>
                  {setupSteps.map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 14, color: colors.text, marginBottom: 10, lineHeight: 1.5 }}>
                      <span style={{ 
                        display: "flex", alignItems: "center", justifyContent: "center",
                        width: 20, height: 20, borderRadius: "50%", 
                        background: colors.accentLight, color: colors.accent, 
                        fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 1
                      }}>{i + 1}</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ─── SECTION CONTENT ────────────────────────────────────────────────────────

function OverviewSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Product Overview" 
        title="ApexOS: The Autonomous AI C-Suite" 
        sub="A full executive team in software — CEO, COO, CFO, CMO, CTO — working collaboratively, 24/7. From strategy to execution." 
      />
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, marginBottom: 40 }}>
        {[
          { role: "AI CEO", color: colors.ceo, icon: Briefcase, desc: "Orchestrates all agents. Strategic vision, conflict resolution, final decisions." },
          { role: "AI COO", color: colors.coo, icon: Activity, desc: "Task decomposition, project management, workflow automation across all tools." },
          { role: "AI CFO", color: colors.cfo, icon: DollarSign, desc: "Real-time financial modeling, forecasting, autonomous payments (X402)." },
          { role: "AI CMO", color: colors.cmo, icon: Megaphone, desc: "Market research, content generation, campaign execution, lead gen." },
          { role: "AI CTO", color: colors.cto, icon: Code2, desc: "Code generation, infra management, security audits, CI/CD." },
          { role: "Analytics", color: colors.analytics, icon: BarChart4, desc: "Continuous monitoring, risk alerts, KPI tracking, predictions." },
        ].map(a => (
          <Card hover key={a.role}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${a.color}15`, color: a.color,
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <a.icon size={24} />
              </div>
              <span style={{ fontWeight: 800, color: colors.text, fontSize: 18, letterSpacing: "-0.01em" }}>{a.role}</span>
            </div>
            <p style={{ color: colors.muted, fontSize: 15, margin: 0, lineHeight: 1.6 }}>{a.desc}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 16, letterSpacing: "0.05em" }}>HIGH-LEVEL SYSTEM FLOW</div>
        <Code>{`User Goal Input
       │
       ▼
┌─────────────────────────────────────────────┐
│           AI CEO (Orchestrator)              │
│  • Gemini 1.5 Pro for strategic reasoning   │
│  • Decomposes goals → assigns to C-suite    │
│  • Resolves agent conflicts                  │
└──────┬──────┬──────┬──────┬─────────────────┘
       │      │      │      │
     COO    CFO    CMO    CTO
       │      │      │      │
       ▼      ▼      ▼      ▼
  Workflow  Budget  Campaigns  Infra
  Engine    Engine  Engine     Engine
       │      │      │      │
       └──────┴──────┴──────┘
                   │
          ┌────────▼────────┐
          │  Results Loop   │
          │  (LangGraph SM) │
          └────────┬────────┘
                   │
          Human Dashboard
          (Approve / Override)`}</Code>
      </Card>
    </motion.div>
  );
}

function OnboardingSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Onboarding Flow" 
        title="Guided Company Setup" 
        sub="The system asks smart questions to configure each AI agent precisely. No generic setup — deeply tailored from question 1." 
      />

      <div style={{ marginBottom: 40, paddingLeft: 12 }}>
        <Step n="1" title="Business Status">
          <strong style={{ color: colors.text }}>Options:</strong> "Running business" / "Registered company" / "Just an idea"<br /><br />
          <strong style={{ color: colors.text }}>Logic:</strong> If "running business" → ask for domain. If "just idea" → skip domain step, configure in lightweight mode, flag CFO agent for projection-only mode.
        </Step>

        <Step n="2" title="Connect Your Domain">
          Input: user types their domain (e.g. <code style={{ color: colors.accent, fontWeight: 600 }}>trysincro.com</code>)<br /><br />
          System verifies DNS ownership via a TXT record challenge:
          <Code>{`// DNS Verification
POST /api/onboarding/verify-domain
{
  "domain": "trysincro.com",
  "verification_token": "apex-verify-abc123xyz"
}`}</Code>
          Once verified → domain is locked to the workspace.
        </Step>

        <Step n="3" title="Provision Executive Emails">
          Input: founder email (e.g. <code style={{ color: colors.accent, fontWeight: 600 }}>laksh@gmail.com</code>)<br /><br />
          System instantly generates role-based addresses for agents (ceo@, cfo@, cmo@, etc.) using Postmark and Cloudflare routing. Agents can now operate autonomously via email.
        </Step>

        <Step n="4" title="Industry & Vertical">
          Dropdown + free text. Preconfigured verticals calibrate the CMO's campaign tone, CFO's benchmark financials, and CTO's default stack recommendations.
        </Step>

        <Step n="5" title="Primary Goals">
          Select up to 3 strategic goals:
          <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
            {["Get first 100 customers", "Raise funding round", "Scale to $1M ARR", "Launch MVP", "Hire first team", "Enter new market"].map(g => (
              <Tag key={g} color={colors.coo} icon={Target}>{g}</Tag>
            ))}
          </div>
        </Step>

        <Step n="6" title="Document Ingestion (Multimodal)">
          Upload Business plan PDF, Financial model XLSX, Pitch deck, or Website URL.<br />
          <Code>{`// Files processed by Gemini Vision & Document AI
.pdf   → extracted via pdf-parse + Gemini
.xlsx  → tabular parsing → CFO agent context
.pptx  → slide OCR → CEO agent context
URL    → Firecrawl scrape → CMO/CTO context`}</Code>
        </Step>

        <Step n="7" title="Oversight Level">
          <div style={{ marginTop: 8, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Tag color={colors.cfo} icon={CheckCircle2}>Full Auto</Tag>
            <Tag color={colors.analytics} icon={Users}>Hybrid</Tag>
            <Tag color={colors.cto} icon={Lightbulb}>Advisory</Tag>
          </div>
          <p style={{ marginTop: 12 }}>Define max autonomous spend limits per action and per day.</p>
        </Step>

        <Step n="8" title="Baseline Audit (2–5 min)">
          All agents run in parallel to generate a 90-day roadmap, market sizing, financial baseline, tech review, and gap analysis.
        </Step>
      </div>

      <Card hover>
        <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 12, letterSpacing: "0.05em" }}>ONBOARDING STATE MACHINE</div>
        <Code dark={false}>{`States: INIT → BUSINESS_TYPE → DOMAIN → EMAIL → INDUSTRY
     → GOALS → DOCUMENTS → OVERSIGHT → INTEGRATIONS
     → BASELINE_AUDIT → ACTIVE

Each state persists to DB. User can resume from any point.`}</Code>
      </Card>
    </motion.div>
  );
}

function EmailSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Email System" 
        title="Autonomous Executive Inbox" 
        sub="Each AI agent has its own inbox. They send, receive, respond, and escalate — with full audit trails." 
      />

      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 16, letterSpacing: "0.05em" }}>PROVISIONING ARCHITECTURE</div>
        <Code>{`Stack:
  Sending:   Postmark API (transactional + bulk)
  Routing:   Cloudflare Email Routing (catch-all)
  Receiving: Postmark Inbound Webhook → /api/email/inbound
  Storing:   Supabase emails table
  Threading: In-Reply-To / References headers preserved`}</Code>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        {[
          { agent: "CMO", color: colors.cmo, icon: Megaphone, actions: ["Send weekly newsletters", "Cold outreach to prospects", "Press release distribution", "Partnership inquiry responses"] },
          { agent: "CFO", color: colors.cfo, icon: DollarSign, actions: ["Invoice generation + sending", "Payment reminders", "Expense approval requests", "Investor updates"] },
          { agent: "COO", color: colors.coo, icon: Activity, actions: ["Meeting scheduling", "Task assignment notifications", "Vendor communication", "Hiring pipeline updates"] },
          { agent: "CTO", color: colors.cto, icon: Code2, actions: ["Incident alerts to team", "API usage reports", "Security digests", "Deploy confirmations"] },
        ].map(a => (
          <Card key={a.agent} hover>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <Tag color={a.color} icon={a.icon}>{a.agent} Agent</Tag>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {a.actions.map(act => (
                <div key={act} style={{ display: "flex", alignItems: "center", gap: 10, color: colors.text, fontSize: 14 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: a.color }} />
                  {act}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

function AgentSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Architecture" 
        title="Multi-Agent Collaboration" 
        sub="LangGraph-based state machine. Agents communicate via structured messages, share memory, and escalate to the CEO agent." 
      />

      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 16, letterSpacing: "0.05em" }}>MESSAGE PROTOCOL</div>
        <Code>{`interface AgentMessage {
  id:           string
  from_agent:   AgentRole        // "CEO" | "COO" | "CFO" | "CMO" | "CTO"
  to_agent:     AgentRole | "ALL"
  type:         "TASK" | "REQUEST" | "RESPONSE" | "ESCALATE" | "VETO"
  priority:     "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  payload:      {
    action:     string
    context:    string
    data:       Record<string,any>
    deadline:   ISO8601 | null
  }
  requires_human: boolean
}`}</Code>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        <Card hover>
          <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 16, letterSpacing: "0.05em" }}>DECISION FLOW & CONFLICTS</div>
          <ol style={{ paddingLeft: 16, margin: 0, color: colors.text, fontSize: 14, lineHeight: 1.8 }}>
            <li>CMO sends APPROVE_SPEND to CFO</li>
            <li>CFO checks marketing budget</li>
            <li>If rejected, CFO sends COUNTER</li>
            <li>CMO accepts or ESCALATES to CEO</li>
            <li>CEO mediates and decides</li>
            <li>Logged to audit_log table</li>
            <li>If requires_human, notifies founder</li>
          </ol>
        </Card>
        <Card hover>
          <div style={{ fontSize: 12, color: colors.muted, fontWeight: 700, marginBottom: 16, letterSpacing: "0.05em" }}>MEMORY ARCHITECTURE</div>
          <ul style={{ paddingLeft: 16, margin: 0, color: colors.text, fontSize: 14, lineHeight: 1.8 }}>
            <li><b>Short-term:</b> Redis (last 20 exchanges)</li>
            <li><b>Long-term:</b> Supabase pgvector (embeddings)</li>
            <li><b>Episodic:</b> Structured event logs</li>
          </ul>
          <p style={{ marginTop: 16, fontSize: 13, color: colors.muted, lineHeight: 1.6 }}>
            On every invocation, vector_search fetches relevant context and injects it into the system prompt.
          </p>
        </Card>
      </div>
    </motion.div>
  );
}

function ApiSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="API Reference" 
        title="REST API Specification" 
        sub="Base URL: https://api.apexos.ai/v1 — Auth: Bearer JWT" 
      />

      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 20 }}>Onboarding</div>
        <ApiBlock method="POST" endpoint="/onboarding/start" desc="Initialize onboarding session. Returns session_id." body={`{ "founder_email": "laksh@gmail.com", "business_type": "running" }`} response={`{ "session_id": "sess_abc123", "next_step": "domain" }`} />
        <ApiBlock method="POST" endpoint="/onboarding/verify-domain" desc="Submit domain and generate DNS verification token." />
      </div>

      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 20 }}>Agents & Messages</div>
        <ApiBlock method="POST" endpoint="/agents/invoke" desc="Manually invoke a specific agent with a prompt." body={`{ "agent": "CMO", "prompt": "Write a cold email sequence" }`} />
        <ApiBlock method="GET" endpoint="/agents/jobs/:job_id" desc="Poll agent job status and get result." />
      </div>

      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 20 }}>Financials (CFO)</div>
        <ApiBlock method="GET" endpoint="/finance/summary" desc="Get live financial KPI summary." response={`{ "mrr": 12400, "burn_rate": 8200, "runway_months": 14.2 }`} />
        <ApiBlock method="POST" endpoint="/finance/payment" desc="Trigger an autonomous X402 payment." body={`{ "to": "vendor_wallet", "amount": 49.99, "currency": "USDC" }`} />
      </div>
    </motion.div>
  );
}

function IntegrationsSection() {
  const integrations = [
    { name: "Shopify", category: "E-commerce", icon: Link2, endpoints: ["GET /admin/api/orders.json"], setupSteps: ["OAuth redirect to Shopify", "CMO pulls product catalog", "CFO syncs revenue"] },
    { name: "Stripe", category: "Payments", icon: DollarSign, endpoints: ["GET /v1/customers", "GET /v1/subscriptions"], setupSteps: ["Input Stripe secret key", "CFO reads MRR/churn", "Billing emails triggered"] },
    { name: "Google Workspace", category: "Productivity", icon: FileText, endpoints: ["Gmail API", "Calendar API", "Drive API"], setupSteps: ["OAuth scopes granted", "COO manages calendar", "CEO stores reports"] },
    { name: "Slack", category: "Communication", icon: Zap, endpoints: ["chat.postMessage"], setupSteps: ["Install Slack app", "Agents post summaries", "Founder can reply to @ApexOS"] },
    { name: "GitHub", category: "Development", icon: Code2, endpoints: ["GET /repos/issues", "POST /pulls"], setupSteps: ["Install GitHub App", "CTO agent reviews PRs", "Security alerts escalated"] },
    { name: "QuickBooks", category: "Accounting", icon: Briefcase, endpoints: ["GET /v3/company/reports/P&L"], setupSteps: ["OAuth connection", "CFO syncs balance sheet", "Invoices auto-reconciled"] },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Addons" 
        title="Integration Marketplace" 
        sub="Seamlessly connect ApexOS to your existing tools via OAuth or API Keys." 
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        {integrations.map(i => <IntegrationCard key={i.name} {...i} />)}
      </div>
    </motion.div>
  );
}

function DatabaseSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Database Schema" 
        title="Supabase PostgreSQL" 
        sub="Core tables powering ApexOS. pgvector extension enabled for agent memory retrieval." 
      />
      <Code>{`-- COMPANIES
create table companies (
  id            uuid primary key default gen_random_uuid(),
  name          text,
  domain        text unique,
  founder_email text,
  oversight     text,  -- 'full_auto' | 'hybrid' | 'advisory'
  created_at    timestamptz default now()
);

-- AGENT MESSAGES
create table agent_messages (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid references companies(id),
  from_agent     text,
  to_agent       text,
  message_type   text,
  payload        jsonb,
  requires_human boolean default false,
  created_at     timestamptz default now()
);

-- MEMORY (pgvector)
create extension if not exists vector;
create table agent_memory (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid references companies(id),
  agent       text,
  content     text,
  embedding   vector(1536),
  created_at  timestamptz default now()
);
create index on agent_memory using ivfflat (embedding vector_cosine_ops);`}</Code>
    </motion.div>
  );
}

function UISection() {
  const screens = [
    { path: "/onboarding", desc: "Multi-step wizard. Smooth slide transitions. Previews auto-generated emails & configurations.", components: ["<OnboardingWizard>", "<StepIndicator>"] },
    { path: "/dashboard", desc: "The executive war room. Agent activity feed, KPI tiles, and pending approvals queue.", components: ["<AgentStatusPanel>", "<KPIGrid>"] },
    { path: "/agents/:role", desc: "Deep-dive into one agent. Current task, memory context, and performance metrics.", components: ["<AgentProfile>", "<TaskHistory>"] },
    { path: "/inbox", desc: "Unified executive inbox. View threads, agent reasoning, and approve/reject draft replies.", components: ["<InboxSidebar>", "<ThreadView>"] },
    { path: "/finance", desc: "CFO dashboard. Live P&L, Runway meter, Scenario planner, and X402 payment log.", components: ["<FinancialCharts>", "<RunwayMeter>"] },
    { path: "/briefings", desc: "Archived executive briefings. Daily/weekly structured reports generated by CEO agent.", components: ["<BriefingList>", "<BriefingReader>"] },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="UI Screens" 
        title="Dashboard Architecture" 
        sub="Next.js App Router. All screens server-rendered with streaming for agent outputs." 
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        {screens.map(screen => (
          <Card key={screen.path} hover>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <Tag color={colors.coo} icon={Monitor}>{screen.path}</Tag>
            </div>
            <p style={{ color: colors.muted, fontSize: 15, lineHeight: 1.6, margin: "0 0 16px 0" }}>{screen.desc}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {screen.components.map(c => <Tag key={c} color={colors.cmo} bg="#8B5CF615">{c}</Tag>)}
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

function TechStackSection() {
  const layers = [
    { layer: "Frontend", color: colors.coo, items: [["Next.js 14", "App Router & SSR"], ["Framer Motion", "Animations"], ["Tailwind CSS", "Styling"]] },
    { layer: "Backend / API", color: colors.cfo, items: [["LangGraph", "Agent Orchestration"], ["FastAPI", "Python microservice"], ["BullMQ", "Job Queues"]] },
    { layer: "AI / LLMs", color: colors.cmo, items: [["Gemini 1.5 Pro", "CEO Orchestrator"], ["Gemini Flash", "Fast Execution"], ["pgvector", "Embeddings"]] },
    { layer: "Infrastructure", color: colors.cto, items: [["Vultr GPU VM", "Model hosting"], ["Supabase", "DB + Auth + Realtime"], ["Cloudflare", "Edge logic & Email"]] },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Tech Stack" 
        title="Full Technology Stack" 
        sub="Every tool chosen for speed and production viability." 
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        {layers.map(layer => (
          <Card key={layer.layer} hover>
            <div style={{ marginBottom: 20 }}>
              <Tag color={layer.color} icon={HardDrive}>{layer.layer}</Tag>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {layer.items.map(([tool, desc]) => (
                <div key={tool} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ 
                    width: 24, height: 24, borderRadius: 6, 
                    background: `${layer.color}15`, color: layer.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0
                  }}>
                    <CheckCircle2 size={14} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, color: colors.text, fontWeight: 700 }}>{tool}</div>
                    <div style={{ fontSize: 13, color: colors.muted }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

function DeploymentSection() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SectionTitle 
        label="Deployment" 
        title="Build & Deploy Plan" 
        sub="20-person team structure with clear pod assignments." 
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20, marginBottom: 40 }}>
        {[
          { pod: "Pod A — Agents", color: colors.cmo, icon: Bot, tasks: ["LangGraph state machine", "CEO orchestrator", "Specialized agents", "Memory system"] },
          { pod: "Pod B — Infra", color: colors.coo, icon: Database, tasks: ["Vultr VM setup", "BullMQ queue", "Cloudflare workers", "Email routing"] },
          { pod: "Pod C — UI", color: colors.accent, icon: Layout, tasks: ["Onboarding wizard", "Dashboard UI", "Inbox interface", "Mobile-responsive"] },
          { pod: "Pod D — Addons", color: colors.cfo, icon: Link2, tasks: ["Shopify + Stripe", "Google Workspace", "Demo seeder", "Load testing"] },
        ].map(pod => (
          <Card key={pod.pod} hover>
            <div style={{ marginBottom: 16 }}>
              <Tag color={pod.color} icon={pod.icon}>{pod.pod}</Tag>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: colors.muted, fontSize: 14, lineHeight: 1.8 }}>
              {pod.tasks.map(t => <li key={t}>{t}</li>)}
            </ul>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

const sectionComponents = {
  "overview": OverviewSection,
  "onboarding-flow": OnboardingSection,
  "email-system": EmailSection,
  "agent-architecture": AgentSection,
  "api-reference": ApiSection,
  "integrations": IntegrationsSection,
  "database-schema": DatabaseSection,
  "ui-screens": UISection,
  "tech-stack": TechStackSection,
  "deployment": DeploymentSection,
};

export default function ApexOSBlueprint() {
  const [active, setActive] = useState("overview");
  const ActiveSection = sectionComponents[active];

  return (
    <div style={{
      background: colors.bg,
      minHeight: "100vh",
      fontFamily: "'Inter', sans-serif",
      color: colors.text,
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
        
        * { box-sizing: border-box; }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #94A3B8;
        }

        .sidebar-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          text-align: left;
          padding: 12px 16px;
          border-radius: 12px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
          color: ${colors.muted};
        }
        .sidebar-btn:hover {
          background: ${colors.surfaceHover};
          color: ${colors.text};
        }
        .sidebar-btn.active {
          background: ${colors.surface};
          color: ${colors.accent};
          box-shadow: ${shadows.sm};
          border: 1px solid ${colors.border};
        }
      `}</style>

      {/* ─── HEADER ─── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: `1px solid ${colors.border}`,
        padding: "16px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 40, height: 40,
            background: `linear-gradient(135deg, ${colors.accent}, ${colors.coo})`,
            borderRadius: 12,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white",
            boxShadow: shadows.glow
          }}>
            <Building2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>ApexOS</div>
            <div style={{ fontSize: 12, color: colors.muted, fontWeight: 500, letterSpacing: "0.02em" }}>SOFTWARE BLUEPRINT v2.0</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Tag color={colors.cfo} icon={CheckCircle2}>SYSTEM HEALTHY</Tag>
          <Tag color={colors.accent} icon={Zap}>ENTERPRISE GRADE</Tag>
        </div>
      </header>

      {/* ─── LAYOUT ─── */}
      <div style={{ display: "flex", flex: 1, maxWidth: 1400, margin: "0 auto", width: "100%" }}>
        
        {/* SIDEBAR */}
        <aside style={{
          width: 280,
          flexShrink: 0,
          padding: "32px 24px",
          position: "sticky",
          top: 73,
          height: "calc(100vh - 73px)",
          overflowY: "auto",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: colors.muted, letterSpacing: "0.1em", marginBottom: 16, paddingLeft: 12, textTransform: "uppercase" }}>
            Documentation
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sections.map(s => {
              const Icon = s.icon;
              const isActive = active === s.id;
              return (
                <button 
                  key={s.id} 
                  className={\`sidebar-btn \${isActive ? 'active' : ''}\`}
                  onClick={() => setActive(s.id)}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                  {s.label}
                  {isActive && (
                    <motion.div layoutId="activeIndicator" style={{ marginLeft: "auto" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: colors.accent }} />
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main style={{ flex: 1, padding: "48px 64px", maxWidth: 960 }}>
          <AnimatePresence mode="wait">
            <ActiveSection key={active} />
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
