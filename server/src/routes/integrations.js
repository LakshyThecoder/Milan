/**
 * ApexOS Integrations API Routes
 * Manages all 3rd-party integrations
 */

import { Router } from 'express';

const router = Router();

// Integration status store (in production, use Redis/DB)
const integrationStatus = new Map();

// Integration configurations
const INTEGRATIONS = {
  // Communication
  slack: {
    category: 'Communication',
    name: 'Slack',
    description: 'Real-time team messaging and notifications',
    icon: 'MessageSquare',
    requiredEnv: ['SLACK_BOT_TOKEN'],
    features: ['Send messages', 'Channel management', 'Bot notifications'],
    authUrl: 'https://slack.com/oauth/v2/authorize',
    setupGuide: 'https://api.slack.com/apps',
  },
  discord: {
    category: 'Communication',
    name: 'Discord',
    description: 'Community and team communication',
    icon: 'MessageCircle',
    requiredEnv: ['DISCORD_BOT_TOKEN'],
    features: ['Bot messages', 'Channel alerts', 'Server management'],
    authUrl: 'https://discord.com/api/oauth2/authorize',
    setupGuide: 'https://discord.com/developers/applications',
  },
  zoom: {
    category: 'Communication',
    name: 'Zoom',
    description: 'Video conferencing and meetings',
    icon: 'Video',
    requiredEnv: ['ZOOM_CLIENT_ID', 'ZOOM_CLIENT_SECRET'],
    features: ['Schedule meetings', 'Join meetings', 'Meeting analytics'],
    authUrl: 'https://zoom.us/oauth/authorize',
    setupGuide: 'https://marketplace.zoom.us/',
  },
  teams: {
    category: 'Communication',
    name: 'Microsoft Teams',
    description: 'Enterprise team collaboration',
    icon: 'Users',
    requiredEnv: ['TEAMS_CLIENT_ID', 'TEAMS_CLIENT_SECRET', 'TEAMS_TENANT_ID'],
    features: ['Channel messages', 'Bot integration', 'Tab apps'],
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    setupGuide: 'https://docs.microsoft.com/en-us/graph/',
  },

  // CRM
  hubspot: {
    category: 'CRM',
    name: 'HubSpot',
    description: 'Marketing, sales, and service CRM',
    icon: 'Database',
    requiredEnv: ['HUBSPOT_API_KEY'],
    features: ['Contact sync', 'Deal tracking', 'Pipeline management'],
    authUrl: 'https://app.hubspot.com/oauth/authorize',
    setupGuide: 'https://developers.hubspot.com/',
  },
  salesforce: {
    category: 'CRM',
    name: 'Salesforce',
    description: 'Enterprise CRM platform',
    icon: 'Cloud',
    requiredEnv: ['SALESFORCE_CLIENT_ID', 'SALESFORCE_CLIENT_SECRET', 'SALESFORCE_INSTANCE_URL'],
    features: ['Opportunity sync', 'Lead management', 'Account tracking'],
    authUrl: 'https://login.salesforce.com/services/oauth2/authorize',
    setupGuide: 'https://developer.salesforce.com/',
  },
  pipedrive: {
    category: 'CRM',
    name: 'Pipedrive',
    description: 'Sales CRM and pipeline management',
    icon: 'Pipeline',
    requiredEnv: ['PIPEDRIVE_API_TOKEN'],
    features: ['Deal sync', 'Pipeline view', 'Activity tracking'],
    authUrl: null, // API key only
    setupGuide: 'https://developers.pipedrive.com/',
  },

  // Finance
  stripe: {
    category: 'Finance',
    name: 'Stripe',
    description: 'Payment processing and billing',
    icon: 'CreditCard',
    requiredEnv: ['STRIPE_SECRET_KEY'],
    features: ['Revenue analytics', 'MRR tracking', 'Customer insights'],
    authUrl: null, // Secret key only
    setupGuide: 'https://dashboard.stripe.com/apikeys',
  },
  quickbooks: {
    category: 'Finance',
    name: 'QuickBooks',
    description: 'Accounting and bookkeeping',
    icon: 'BookOpen',
    requiredEnv: ['QUICKBOOKS_CLIENT_ID', 'QUICKBOOKS_CLIENT_SECRET'],
    features: ['Invoice sync', 'Expense tracking', 'Financial reports'],
    authUrl: 'https://appcenter.intuit.com/connect/oauth2',
    setupGuide: 'https://developer.intuit.com/',
  },
  brex: {
    category: 'Finance',
    name: 'Brex',
    description: 'Corporate card and expense management',
    icon: 'Wallet',
    requiredEnv: ['BREX_API_KEY'],
    features: ['Expense sync', 'Budget tracking', 'Receipt management'],
    authUrl: null, // API key only
    setupGuide: 'https://developer.brex.com/',
  },

  // Productivity
  notion: {
    category: 'Productivity',
    name: 'Notion',
    description: 'All-in-one workspace',
    icon: 'FileText',
    requiredEnv: ['NOTION_INTEGRATION_TOKEN'],
    features: ['Page creation', 'Database sync', 'Wiki management'],
    authUrl: 'https://api.notion.com/v1/oauth/authorize',
    setupGuide: 'https://www.notion.so/my-integrations',
  },
  confluence: {
    category: 'Productivity',
    name: 'Confluence',
    description: 'Team documentation and wiki',
    icon: 'Book',
    requiredEnv: ['CONFLUENCE_CLIENT_ID', 'CONFLUENCE_CLIENT_SECRET'],
    features: ['Page sync', 'Space management', 'Documentation'],
    authUrl: 'https://auth.atlassian.com/authorize',
    setupGuide: 'https://developer.atlassian.com/cloud/confluence/',
  },
  asana: {
    category: 'Productivity',
    name: 'Asana',
    description: 'Project and task management',
    icon: 'CheckSquare',
    requiredEnv: ['ASANA_PERSONAL_TOKEN'],
    features: ['Task sync', 'Project tracking', 'Team assignments'],
    authUrl: null, // Personal token only
    setupGuide: 'https://developers.asana.com/',
  },

  // Marketing
  mailchimp: {
    category: 'Marketing',
    name: 'Mailchimp',
    description: 'Email marketing and automation',
    icon: 'Mail',
    requiredEnv: ['MAILCHIMP_API_KEY'],
    features: ['Campaign creation', 'Audience sync', 'Email analytics'],
    authUrl: null, // API key only
    setupGuide: 'https://mailchimp.com/developer/',
  },
  intercom: {
    category: 'Marketing',
    name: 'Intercom',
    description: 'Customer messaging platform',
    icon: 'MessageCircle',
    requiredEnv: ['INTERCOM_ACCESS_TOKEN'],
    features: ['Message sync', 'Conversation tracking', 'User data'],
    authUrl: null, // Access token only
    setupGuide: 'https://developers.intercom.com/',
  },
  segment: {
    category: 'Marketing',
    name: 'Segment',
    description: 'Customer data platform',
    icon: 'PieChart',
    requiredEnv: ['SEGMENT_WRITE_KEY'],
    features: ['Event tracking', 'User identification', 'Analytics'],
    authUrl: null, // Write key only
    setupGuide: 'https://segment.com/docs/',
  },

  // Developer
  github: {
    category: 'Developer',
    name: 'GitHub',
    description: 'Code repository and collaboration',
    icon: 'Github',
    requiredEnv: ['GITHUB_PERSONAL_TOKEN'],
    features: ['Repo insights', 'Issue tracking', 'PR analytics'],
    authUrl: 'https://github.com/login/oauth/authorize',
    setupGuide: 'https://github.com/settings/tokens',
  },
  vercel: {
    category: 'Developer',
    name: 'Vercel',
    description: 'Frontend deployment platform',
    icon: 'Triangle',
    requiredEnv: ['VERCEL_TOKEN'],
    features: ['Deployment tracking', 'Analytics sync', 'Team management'],
    authUrl: null, // Token only
    setupGuide: 'https://vercel.com/account/tokens',
  },
  datadog: {
    category: 'Developer',
    name: 'Datadog',
    description: 'Monitoring and observability',
    icon: 'Activity',
    requiredEnv: ['DATADOG_API_KEY', 'DATADOG_APP_KEY'],
    features: ['Metrics sync', 'Dashboard creation', 'Alerting'],
    authUrl: null, // API keys only
    setupGuide: 'https://docs.datadoghq.com/api/',
  },
  sentry: {
    category: 'Developer',
    name: 'Sentry',
    description: 'Error tracking and performance',
    icon: 'AlertTriangle',
    requiredEnv: ['SENTRY_AUTH_TOKEN'],
    features: ['Issue sync', 'Error analytics', 'Release tracking'],
    authUrl: null, // Auth token only
    setupGuide: 'https://sentry.io/settings/account/api/auth-tokens/',
  },
};

// Check if integration is configured
const isConfigured = (integrationId) => {
  const config = INTEGRATIONS[integrationId];
  if (!config) return false;
  
  return config.requiredEnv.every(envVar => !!process.env[envVar]);
};

// Get integration status
const getStatus = (integrationId) => {
  return integrationStatus.get(integrationId) || {
    status: isConfigured(integrationId) ? 'configured' : 'not_configured',
    lastUpdated: null,
    metadata: {},
  };
};

// Update integration status
const updateStatus = (integrationId, status, metadata = {}) => {
  integrationStatus.set(integrationId, {
    status,
    lastUpdated: new Date().toISOString(),
    metadata,
  });
};

// ───────────────────────────────────────────────────────────────
// ROUTES
// ───────────────────────────────────────────────────────────────

// Get all integrations
router.get('/', (req, res) => {
  const categories = {};
  
  Object.entries(INTEGRATIONS).forEach(([id, config]) => {
    if (!categories[config.category]) {
      categories[config.category] = [];
    }
    
    const status = getStatus(id);
    
    categories[config.category].push({
      id,
      name: config.name,
      description: config.description,
      icon: config.icon,
      status: status.status,
      isConfigured: isConfigured(id),
      features: config.features,
      setupGuide: config.setupGuide,
    });
  });
  
  res.json({
    categories,
    total: Object.keys(INTEGRATIONS).length,
    configured: Object.keys(INTEGRATIONS).filter(isConfigured).length,
    timestamp: new Date().toISOString(),
  });
});

// Get specific integration
router.get('/:integrationId', (req, res) => {
  const { integrationId } = req.params;
  const config = INTEGRATIONS[integrationId];
  
  if (!config) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  const status = getStatus(integrationId);
  
  res.json({
    id: integrationId,
    ...config,
    requiredEnv: undefined, // Don't expose required env vars
    status: status.status,
    isConfigured: isConfigured(integrationId),
    lastUpdated: status.lastUpdated,
    metadata: status.metadata,
  });
});

// Get integration status
router.get('/:integrationId/status', (req, res) => {
  const { integrationId } = req.params;
  
  if (!INTEGRATIONS[integrationId]) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  res.json({
    integration: integrationId,
    ...getStatus(integrationId),
    isConfigured: isConfigured(integrationId),
  });
});

// Connect integration
router.post('/:integrationId/connect', async (req, res) => {
  const { integrationId } = req.params;
  const config = INTEGRATIONS[integrationId];
  
  if (!config) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  if (!isConfigured(integrationId)) {
    return res.status(400).json({ 
      error: 'Integration not configured',
      message: `Missing required environment variables: ${config.requiredEnv.join(', ')}`,
      setupGuide: config.setupGuide,
    });
  }
  
  try {
    // Test the connection
    // This would vary by integration type
    updateStatus(integrationId, 'connected', { connectedAt: new Date().toISOString() });
    
    res.json({
      success: true,
      integration: integrationId,
      status: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    updateStatus(integrationId, 'error', { error: error.message });
    res.status(500).json({
      error: 'Failed to connect integration',
      details: error.message,
    });
  }
});

// Disconnect integration
router.post('/:integrationId/disconnect', (req, res) => {
  const { integrationId } = req.params;
  
  if (!INTEGRATIONS[integrationId]) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  updateStatus(integrationId, 'disconnected', { disconnectedAt: new Date().toISOString() });
  
  res.json({
    success: true,
    integration: integrationId,
    status: 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Send notification via integration
router.post('/:integrationId/notify', async (req, res) => {
  const { integrationId } = req.params;
  const { message, channel, metadata = {} } = req.body;
  
  if (!INTEGRATIONS[integrationId]) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  const status = getStatus(integrationId);
  if (status.status !== 'connected') {
    return res.status(400).json({ 
      error: 'Integration not connected',
      status: status.status,
    });
  }
  
  try {
    // Send notification based on integration type
    // This would call the actual integration service
    
    res.json({
      success: true,
      integration: integrationId,
      message,
      channel,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to send notification',
      details: error.message,
    });
  }
});

// Get integration data (e.g., revenue, pipeline, etc.)
router.get('/:integrationId/data', async (req, res) => {
  const { integrationId } = req.params;
  const { type, startDate, endDate } = req.query;
  
  if (!INTEGRATIONS[integrationId]) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  const status = getStatus(integrationId);
  if (status.status !== 'connected') {
    return res.status(400).json({ 
      error: 'Integration not connected',
      status: status.status,
    });
  }
  
  try {
    // Fetch data based on integration type
    // This would call the actual integration service
    
    res.json({
      integration: integrationId,
      dataType: type,
      startDate,
      endDate,
      data: {}, // Actual data would come from integration
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch data',
      details: error.message,
    });
  }
});

// OAuth callback handler
router.get('/:integrationId/callback', async (req, res) => {
  const { integrationId } = req.params;
  const { code, state } = req.query;
  
  if (!INTEGRATIONS[integrationId]) {
    return res.status(404).json({ error: 'Integration not found' });
  }
  
  try {
    // Handle OAuth callback
    // Exchange code for tokens, etc.
    
    updateStatus(integrationId, 'connected', { 
      connectedAt: new Date().toISOString(),
      oauthCode: code,
    });
    
    // Redirect to frontend success page
    res.redirect(`${process.env.FRONTEND_ORIGIN}/integrations?success=${integrationId}`);
  } catch (error) {
    updateStatus(integrationId, 'error', { error: error.message });
    res.redirect(`${process.env.FRONTEND_ORIGIN}/integrations?error=${integrationId}`);
  }
});

// Sync agent data to all connected integrations
router.post('/sync', async (req, res) => {
  const { agentType, data } = req.body;
  
  const results = {};
  
  // Iterate through all integrations and sync where applicable
  for (const [id, config] of Object.entries(INTEGRATIONS)) {
    const status = getStatus(id);
    
    if (status.status === 'connected') {
      try {
        // Sync data based on integration type
        results[id] = { success: true, synced: true };
      } catch (error) {
        results[id] = { success: false, error: error.message };
      }
    } else {
      results[id] = { success: false, reason: 'not_connected' };
    }
  }
  
  res.json({
    agentType,
    syncResults: results,
    timestamp: new Date().toISOString(),
  });
});

// Broadcast message to all connected communication integrations
router.post('/broadcast', async (req, res) => {
  const { agentType, message, metadata = {} } = req.body;
  
  const communicationIntegrations = ['slack', 'discord', 'teams'];
  const results = {};
  
  for (const id of communicationIntegrations) {
    const status = getStatus(id);
    
    if (status.status === 'connected') {
      try {
        // Send notification via integration
        results[id] = { success: true, sent: true };
      } catch (error) {
        results[id] = { success: false, error: error.message };
      }
    } else {
      results[id] = { success: false, reason: 'not_connected' };
    }
  }
  
  res.json({
    agentType,
    message,
    broadcastResults: results,
    timestamp: new Date().toISOString(),
  });
});

export default router;
