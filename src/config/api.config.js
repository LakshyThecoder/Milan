/**
 * ApexOS - API Configuration
 * All API keys and endpoints in one place
 * 
 * REQUIRED APIS:
 * 1. Google Gemini API - AI reasoning and content generation ($300 credit)
 * 2. Speechmatics API - Real-time voice transcription ($200 credit)
 * 3. Vultr Serverless Inference - Primary LLM engine ($200 credit)
 *    Models: llama-3.1-8b (fast), llama-3.1-70b (balanced), llama-3.3-70b (reasoning)
 * 
 * OPTIONAL INTEGRATIONS: Slack, Discord, Zoom, Stripe, etc. (users connect these via UI)
 */

// ============================================
// CORE AI APIS (REQUIRED)
// ============================================

export const GEMINI_CONFIG = {
  API_KEY: import.meta.env.VITE_GEMINI_API_KEY || '',
  BASE_URL: 'https://generativelanguage.googleapis.com/v1beta',
  MODELS: {
    FLASH: 'gemini-2.0-flash',      // Fast responses
    PRO: 'gemini-2.5-pro-preview-05-06', // Complex reasoning
  },
  getEndpoint: (model) => `${GEMINI_CONFIG.BASE_URL}/models/${model}:generateContent`,
};

export const SPEECHMATICS_CONFIG = {
  API_KEY: import.meta.env.VITE_SPEECHMATICS_API_KEY || '',
  WS_URL: 'wss://eu2.rt.speechmatics.com/v2',
  LANGUAGE: 'en',
  FEATURES: {
    'punctuation-enhanced': true,
    'speaker-diarization': true,
  },
};

// ============================================
// VULTR SERVERLESS INFERENCE (REQUIRED)
// ============================================

export const VULTR_CONFIG = {
  API_KEY: import.meta.env.VITE_VULTR_API_KEY || '',
  BASE_URL: import.meta.env.VITE_VULTR_INFERENCE_URL || 'https://api.vultrinference.com/v1',
  DEFAULT_MODEL: import.meta.env.VITE_VULTR_MODEL || 'llama-3.1-70b-instruct',
  // Model routing by task type
  MODELS: {
    FAST: 'llama-3.1-8b-instruct',           // Quick responses
    BALANCED: 'llama-3.1-70b-instruct',     // Default reasoning
    REASONING: 'llama-3.3-70b-instruct',    // Deep analysis
    CODE: 'codellama-34b-instruct',         // Code generation
  },
  getChatEndpoint: () => `${VULTR_CONFIG.BASE_URL}/chat/completions`,
  getModelsEndpoint: () => `${VULTR_CONFIG.BASE_URL}/models`,
};

// ============================================
// INTEGRATION APIS (OPTIONAL - Connect as needed)
// ============================================

export const INTEGRATIONS = {
  // Communication
  SLACK: {
    CLIENT_ID: import.meta.env.VITE_SLACK_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_SLACK_CLIENT_SECRET || '',
    BOT_TOKEN: import.meta.env.VITE_SLACK_BOT_TOKEN || '',
    SCOPES: ['chat:write', 'channels:read', 'users:read'],
    REDIRECT_URI: `${window.location.origin}/integrations/slack/callback`,
  },
  
  DISCORD: {
    CLIENT_ID: import.meta.env.VITE_DISCORD_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_DISCORD_CLIENT_SECRET || '',
    BOT_TOKEN: import.meta.env.VITE_DISCORD_BOT_TOKEN || '',
    SCOPES: ['bot', 'messages.read', 'guilds'],
    PERMISSIONS: 274877910080, // Send messages, read messages, etc.
  },
  
  ZOOM: {
    CLIENT_ID: import.meta.env.VITE_ZOOM_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_ZOOM_CLIENT_SECRET || '',
    SDK_KEY: import.meta.env.VITE_ZOOM_SDK_KEY || '',
    SDK_SECRET: import.meta.env.VITE_ZOOM_SDK_SECRET || '',
    SCOPES: ['meeting:read', 'meeting:write', 'user:read'],
  },
  
  TEAMS: {
    CLIENT_ID: import.meta.env.VITE_TEAMS_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_TEAMS_CLIENT_SECRET || '',
    TENANT_ID: import.meta.env.VITE_TEAMS_TENANT_ID || '',
  },

  // CRM
  HUBSPOT: {
    CLIENT_ID: import.meta.env.VITE_HUBSPOT_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_HUBSPOT_CLIENT_SECRET || '',
    API_KEY: import.meta.env.VITE_HUBSPOT_API_KEY || '',
    SCOPES: ['crm.objects.contacts.read', 'crm.objects.contacts.write', 'crm.schemas.contacts.read'],
    REDIRECT_URI: `${window.location.origin}/integrations/hubspot/callback`,
  },
  
  SALESFORCE: {
    CLIENT_ID: import.meta.env.VITE_SALESFORCE_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_SALESFORCE_CLIENT_SECRET || '',
    INSTANCE_URL: import.meta.env.VITE_SALESFORCE_INSTANCE_URL || '',
  },
  
  PIPEDRIVE: {
    API_TOKEN: import.meta.env.VITE_PIPEDRIVE_API_TOKEN || '',
    COMPANY_DOMAIN: import.meta.env.VITE_PIPEDRIVE_COMPANY_DOMAIN || '',
  },

  // Finance
  STRIPE: {
    PUBLISHABLE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
    SECRET_KEY: import.meta.env.VITE_STRIPE_SECRET_KEY || '',
    WEBHOOK_SECRET: import.meta.env.VITE_STRIPE_WEBHOOK_SECRET || '',
  },
  
  QUICKBOOKS: {
    CLIENT_ID: import.meta.env.VITE_QUICKBOOKS_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_QUICKBOOKS_CLIENT_SECRET || '',
    ENVIRONMENT: import.meta.env.VITE_QUICKBOOKS_ENVIRONMENT || 'sandbox',
  },
  
  BREX: {
    API_KEY: import.meta.env.VITE_BREX_API_KEY || '',
    BASE_URL: 'https://platform.brexapis.com',
  },

  // Productivity
  NOTION: {
    CLIENT_ID: import.meta.env.VITE_NOTION_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_NOTION_CLIENT_SECRET || '',
    INTEGRATION_TOKEN: import.meta.env.VITE_NOTION_INTEGRATION_TOKEN || '',
    REDIRECT_URI: `${window.location.origin}/integrations/notion/callback`,
  },
  
  CONFLUENCE: {
    CLIENT_ID: import.meta.env.VITE_CONFLUENCE_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_CONFLUENCE_CLIENT_SECRET || '',
    BASE_URL: import.meta.env.VITE_CONFLUENCE_BASE_URL || '',
  },
  
  ASANA: {
    CLIENT_ID: import.meta.env.VITE_ASANA_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_ASANA_CLIENT_SECRET || '',
    PERSONAL_TOKEN: import.meta.env.VITE_ASANA_PERSONAL_TOKEN || '',
  },

  // Marketing
  MAILCHIMP: {
    API_KEY: import.meta.env.VITE_MAILCHIMP_API_KEY || '',
    SERVER_PREFIX: import.meta.env.VITE_MAILCHIMP_SERVER_PREFIX || '', // e.g., 'us1'
  },
  
  INTERCOM: {
    ACCESS_TOKEN: import.meta.env.VITE_INTERCOM_ACCESS_TOKEN || '',
    APP_ID: import.meta.env.VITE_INTERCOM_APP_ID || '',
  },
  
  SEGMENT: {
    WRITE_KEY: import.meta.env.VITE_SEGMENT_WRITE_KEY || '',
  },

  // Developer
  GITHUB: {
    CLIENT_ID: import.meta.env.VITE_GITHUB_CLIENT_ID || '',
    CLIENT_SECRET: import.meta.env.VITE_GITHUB_CLIENT_SECRET || '',
    PERSONAL_TOKEN: import.meta.env.VITE_GITHUB_PERSONAL_TOKEN || '',
    SCOPES: ['repo', 'read:user', 'read:org'],
  },
  
  VERCEL: {
    TOKEN: import.meta.env.VITE_VERCEL_TOKEN || '',
    TEAM_ID: import.meta.env.VITE_VERCEL_TEAM_ID || '',
  },
  
  DATADOG: {
    API_KEY: import.meta.env.VITE_DATADOG_API_KEY || '',
    APP_KEY: import.meta.env.VITE_DATADOG_APP_KEY || '',
    SITE: import.meta.env.VITE_DATADOG_SITE || 'datadoghq.com',
  },
  
  SENTRY: {
    DSN: import.meta.env.VITE_SENTRY_DSN || '',
    AUTH_TOKEN: import.meta.env.VITE_SENTRY_AUTH_TOKEN || '',
    ORG_SLUG: import.meta.env.VITE_SENTRY_ORG_SLUG || '',
  },

  // Analytics
  GOOGLE_ANALYTICS: {
    MEASUREMENT_ID: import.meta.env.VITE_GA_MEASUREMENT_ID || '', // G-XXXXXXXXXX
    API_SECRET: import.meta.env.VITE_GA_API_SECRET || '',
  },
};

// ============================================
// BACKEND CONFIGURATION
// ============================================

export const BACKEND_CONFIG = {
  URL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001',
  WS_URL: import.meta.env.VITE_BACKEND_WS_URL || 'ws://localhost:3001',
  API_VERSION: 'v1',
  getEndpoint: (path) => `${BACKEND_CONFIG.URL}/api/${BACKEND_CONFIG.API_VERSION}${path}`,
};

// ============================================
// AGENT CONFIGURATION
// ============================================

export const AGENT_CONFIG = {
  // Each agent gets their own email domain suffix
  EMAIL_DOMAINS: {
    CEO: 'ceo',
    CFO: 'cfo',
    CSO: 'cso',
    CMO: 'cmo',
    CTO: 'cto',
  },
  
  // Default agent capabilities
  CAPABILITIES: {
    CEO: [
      'strategic_planning',
      'okr_management',
      'investor_relations',
      'board_reporting',
      'decision_frameworks',
      'risk_assessment',
    ],
    CFO: [
      'financial_modeling',
      'burn_rate_analysis',
      'fundraising_strategy',
      'cap_table_management',
      'budget_planning',
      'revenue_forecasting',
    ],
    CSO: [
      'pipeline_management',
      'sales_strategy',
      'lead_scoring',
      'crm_integration',
      'customer_success',
      'revenue_optimization',
    ],
    CMO: [
      'brand_strategy',
      'content_marketing',
      'seo_optimization',
      'social_media',
      'email_campaigns',
      'ad_campaigns',
    ],
    CTO: [
      'tech_architecture',
      'engineering_roadmap',
      'hiring_plans',
      'code_review',
      'security_audit',
      'infrastructure',
    ],
  },
};

// ============================================
// FEATURE FLAGS
// ============================================

export const FEATURES = {
  ENABLE_VOICE: true,
  ENABLE_COLLABORATION: true,
  ENABLE_INBOX: true,
  ENABLE_INTEGRATIONS: true,
  ENABLE_REALTIME: true,
  ENABLE_ANALYTICS: true,
};

// ============================================
// VALIDATION HELPERS
// ============================================

export const validateConfig = () => {
  const required = [
    'VITE_GEMINI_API_KEY',
    'VITE_SPEECHMATICS_API_KEY',
    'VITE_VULTR_API_KEY',
  ];
  
  const missing = required.filter(key => !import.meta.env[key]);
  
  if (missing.length > 0) {
    console.warn(`⚠️ Missing required API keys: ${missing.join(', ')}`);
    console.warn('Some features may not work properly.');
    return false;
  }
  
  console.log('✅ All required API keys are configured');
  return true;
};

export const getAgentEmail = (userEmail, agentType) => {
  if (!userEmail) return null;
  const [localPart, domain] = userEmail.split('@');
  return `${AGENT_CONFIG.EMAIL_DOMAINS[agentType]}.${localPart}@${domain}`;
};

export default {
  GEMINI: GEMINI_CONFIG,
  SPEECHMATICS: SPEECHMATICS_CONFIG,
  VULTR: VULTR_CONFIG,
  INTEGRATIONS,
  BACKEND: BACKEND_CONFIG,
  AGENT: AGENT_CONFIG,
  FEATURES,
  validateConfig,
  getAgentEmail,
};
