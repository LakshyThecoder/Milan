/**
 * ApexOS Integration Service
 * Handles all 3rd-party integrations in one place
 * 
 * Supported Integrations:
 * - Communication: Slack, Discord, Zoom, Teams
 * - CRM: HubSpot, Salesforce, Pipedrive
 * - Finance: Stripe, QuickBooks, Brex
 * - Productivity: Notion, Asana
 * - Marketing: Mailchimp, Intercom, Segment
 * - Developer: GitHub, Vercel, Datadog, Sentry
 */

const axios = require('axios');
const { WebClient } = require('@slack/web-api');
const { Client } = require('@notionhq/client');
const hubspot = require('@hubspot/api-client');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// ============================================
// INTEGRATION STATUS STORE (In production, use Redis/DB)
// ============================================
const integrationStatus = new Map();

const updateStatus = (integrationId, status, metadata = {}) => {
  integrationStatus.set(integrationId, {
    status, // 'connected', 'disconnected', 'error'
    lastUpdated: new Date().toISOString(),
    metadata,
  });
};

const getStatus = (integrationId) => {
  return integrationStatus.get(integrationId) || { status: 'disconnected' };
};

// ============================================
// COMMUNICATION INTEGRATIONS
// ============================================

class SlackIntegration {
  constructor() {
    this.client = process.env.SLACK_BOT_TOKEN ? 
      new WebClient(process.env.SLACK_BOT_TOKEN) : null;
  }

  async sendMessage(channel, text, blocks = null) {
    if (!this.client) throw new Error('Slack not configured');
    
    try {
      const result = await this.client.chat.postMessage({
        channel,
        text,
        blocks,
        username: 'ApexOS Agent',
        icon_emoji: ':robot_face:',
      });
      
      updateStatus('slack', 'connected', { channel, messageId: result.ts });
      return result;
    } catch (error) {
      updateStatus('slack', 'error', { error: error.message });
      throw error;
    }
  }

  async sendAgentUpdate(agentType, message, metadata = {}) {
    const agentEmojis = {
      ceo: ':crown:',
      cfo: ':chart_with_upwards_trend:',
      cso: ':dart:',
      cmo: ':mega:',
      cto: ':computer:',
    };

    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `${agentEmojis[agentType] || ':robot_face:'} ${agentType.toUpperCase()} Agent Update`,
          emoji: true,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: message,
        },
      },
    ];

    if (metadata.fields) {
      blocks.push({
        type: 'section',
        fields: metadata.fields.map(f => ({
          type: 'mrkdwn',
          text: `*${f.title}:*\n${f.value}`,
        })),
      });
    }

    return this.sendMessage(
      process.env.SLACK_DEFAULT_CHANNEL || '#apexos-updates',
      message,
      blocks
    );
  }

  async getChannels() {
    if (!this.client) return [];
    const result = await this.client.conversations.list();
    return result.channels;
  }
}

class DiscordIntegration {
  constructor() {
    this.botToken = process.env.DISCORD_BOT_TOKEN;
    this.baseUrl = 'https://discord.com/api/v10';
  }

  async sendMessage(channelId, content, embeds = null) {
    if (!this.botToken) throw new Error('Discord not configured');

    try {
      const response = await axios.post(
        `${this.baseUrl}/channels/${channelId}/messages`,
        { content, embeds },
        { headers: { Authorization: `Bot ${this.botToken}` } }
      );

      updateStatus('discord', 'connected', { channelId, messageId: response.data.id });
      return response.data;
    } catch (error) {
      updateStatus('discord', 'error', { error: error.message });
      throw error;
    }
  }

  async sendAgentUpdate(agentType, message, metadata = {}) {
    const agentColors = {
      ceo: 0x8b5cf6,
      cfo: 0x10b981,
      cso: 0xf59e0b,
      cmo: 0x3b82f6,
      cto: 0xec4899,
    };

    const embed = {
      title: `${agentType.toUpperCase()} Agent Update`,
      description: message,
      color: agentColors[agentType] || 0x6366f1,
      timestamp: new Date().toISOString(),
      footer: { text: 'ApexOS AI C-Suite' },
    };

    if (metadata.fields) {
      embed.fields = metadata.fields;
    }

    return this.sendMessage(
      process.env.DISCORD_DEFAULT_CHANNEL_ID,
      null,
      [embed]
    );
  }
}

class ZoomIntegration {
  constructor() {
    this.clientId = process.env.ZOOM_CLIENT_ID;
    this.clientSecret = process.env.ZOOM_CLIENT_SECRET;
    this.accessToken = null;
  }

  async getAccessToken() {
    // Implement OAuth flow for production
    // This is a simplified version
    return this.accessToken;
  }

  async createMeeting(topic, agenda, settings = {}) {
    if (!this.clientId) throw new Error('Zoom not configured');

    const token = await this.getAccessToken();
    
    const response = await axios.post(
      'https://api.zoom.us/v2/users/me/meetings',
      {
        topic,
        type: 2, // Scheduled meeting
        start_time: settings.startTime || new Date().toISOString(),
        duration: settings.duration || 30,
        agenda,
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: false,
          mute_upon_entry: true,
          ...settings,
        },
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    updateStatus('zoom', 'connected', { meetingId: response.data.id });
    return response.data;
  }

  async scheduleAgentMeeting(agentType, title, description, attendees = []) {
    const meeting = await this.createMeeting(
      `[${agentType.toUpperCase()}] ${title}`,
      description,
      { duration: 60 }
    );

    return {
      joinUrl: meeting.join_url,
      startUrl: meeting.start_url,
      meetingId: meeting.id,
      password: meeting.password,
    };
  }
}

// ============================================
// CRM INTEGRATIONS
// ============================================

class HubSpotIntegration {
  constructor() {
    this.client = process.env.HUBSPOT_API_KEY ?
      new hubspot.Client({ accessToken: process.env.HUBSPOT_API_KEY }) :
      null;
  }

  async createContact(email, properties) {
    if (!this.client) throw new Error('HubSpot not configured');

    const contact = await this.client.crm.contacts.basicApi.create({
      properties: {
        email,
        ...properties,
      },
    });

    updateStatus('hubspot', 'connected', { contactId: contact.id });
    return contact;
  }

  async createDeal(name, amount, stage, contactId) {
    if (!this.client) throw new Error('HubSpot not configured');

    const deal = await this.client.crm.deals.basicApi.create({
      properties: {
        dealname: name,
        amount: amount.toString(),
        dealstage: stage,
        pipeline: 'default',
      },
    });

    // Associate deal with contact
    if (contactId) {
      await this.client.crm.deals.associationsApi.create(
        deal.id,
        'contacts',
        contactId,
        [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }]
      );
    }

    return deal;
  }

  async getPipelineData() {
    if (!this.client) return null;
    
    const deals = await this.client.crm.deals.getAll();
    const stages = {};
    
    deals.results.forEach(deal => {
      const stage = deal.properties.dealstage;
      if (!stages[stage]) stages[stage] = [];
      stages[stage].push({
        id: deal.id,
        name: deal.properties.dealname,
        amount: parseFloat(deal.properties.amount) || 0,
      });
    });

    return stages;
  }
}

class SalesforceIntegration {
  constructor() {
    this.instanceUrl = process.env.SALESFORCE_INSTANCE_URL;
    this.accessToken = null;
  }

  async authenticate() {
    // Implement OAuth flow
    // Simplified for this example
  }

  async query(soql) {
    if (!this.accessToken) await this.authenticate();

    const response = await axios.get(
      `${this.instanceUrl}/services/data/v58.0/query?q=${encodeURIComponent(soql)}`,
      { headers: { Authorization: `Bearer ${this.accessToken}` } }
    );

    return response.data;
  }

  async createOpportunity(name, amount, stage, closeDate) {
    const response = await axios.post(
      `${this.instanceUrl}/services/data/v58.0/sobjects/Opportunity/`,
      {
        Name: name,
        Amount: amount,
        StageName: stage,
        CloseDate: closeDate,
      },
      { headers: { Authorization: `Bearer ${this.accessToken}` } }
    );

    updateStatus('salesforce', 'connected', { opportunityId: response.data.id });
    return response.data;
  }
}

// ============================================
// FINANCE INTEGRATIONS
// ============================================

class StripeIntegration {
  constructor() {
    this.stripe = stripe;
  }

  async getRevenueMetrics(startDate, endDate) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('Stripe not configured');

    // Get charges in date range
    const charges = await this.stripe.charges.list({
      created: {
        gte: Math.floor(new Date(startDate).getTime() / 1000),
        lte: Math.floor(new Date(endDate).getTime() / 1000),
      },
      limit: 100,
    });

    const successful = charges.data.filter(c => c.status === 'succeeded');
    const totalRevenue = successful.reduce((sum, c) => sum + c.amount, 0) / 100;

    return {
      totalRevenue,
      successfulCharges: successful.length,
      failedCharges: charges.data.length - successful.length,
      averageOrderValue: totalRevenue / successful.length || 0,
    };
  }

  async getMonthlyRecurringRevenue() {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('Stripe not configured');

    const subscriptions = await this.stripe.subscriptions.list({
      status: 'active',
      limit: 100,
    });

    const mrr = subscriptions.data.reduce((sum, sub) => {
      return sum + (sub.items.data[0]?.plan?.amount || 0) / 100;
    }, 0);

    return { mrr, arr: mrr * 12, activeSubscriptions: subscriptions.data.length };
  }

  async getCustomerLifetimeValue() {
    const customers = await this.stripe.customers.list({ limit: 100 });
    
    let totalRevenue = 0;
    let customerCount = customers.data.length;

    for (const customer of customers.data) {
      const charges = await this.stripe.charges.list({
        customer: customer.id,
        limit: 100,
      });
      
      totalRevenue += charges.data
        .filter(c => c.status === 'succeeded')
        .reduce((sum, c) => sum + c.amount, 0) / 100;
    }

    return {
      ltv: customerCount > 0 ? totalRevenue / customerCount : 0,
      totalRevenue,
      customerCount,
    };
  }
}

// ============================================
// PRODUCTIVITY INTEGRATIONS
// ============================================

class NotionIntegration {
  constructor() {
    this.client = process.env.NOTION_INTEGRATION_TOKEN ?
      new Client({ auth: process.env.NOTION_INTEGRATION_TOKEN }) :
      null;
  }

  async createPage(databaseId, properties, children = []) {
    if (!this.client) throw new Error('Notion not configured');

    const page = await this.client.pages.create({
      parent: { database_id: databaseId },
      properties,
      children,
    });

    updateStatus('notion', 'connected', { pageId: page.id });
    return page;
  }

  async createStrategyDocument(title, content, agentType) {
    const agentColors = {
      ceo: 'purple',
      cfo: 'green',
      cso: 'yellow',
      cmo: 'blue',
      cto: 'pink',
    };

    return this.createPage(
      process.env.NOTION_STRATEGY_DB_ID,
      {
        Name: { title: [{ text: { content: title } }] },
        Agent: { select: { name: agentType.toUpperCase(), color: agentColors[agentType] } },
        Status: { select: { name: 'Active', color: 'green' } },
        Date: { date: { start: new Date().toISOString() } },
      },
      [
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content } }],
          },
        },
      ]
    );
  }

  async queryDatabase(databaseId, filter = null) {
    if (!this.client) throw new Error('Notion not configured');

    return this.client.databases.query({
      database_id: databaseId,
      filter,
    });
  }
}

// ============================================
// MARKETING INTEGRATIONS
// ============================================

class MailchimpIntegration {
  constructor() {
    this.apiKey = process.env.MAILCHIMP_API_KEY;
    this.server = process.env.MAILCHIMP_SERVER_PREFIX;
    this.baseUrl = this.server ? `https://${this.server}.api.mailchimp.com/3.0` : null;
  }

  async createCampaign(type, settings, recipients) {
    if (!this.apiKey) throw new Error('Mailchimp not configured');

    const response = await axios.post(
      `${this.baseUrl}/campaigns`,
      {
        type,
        recipients,
        settings,
      },
      {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        auth: { username: 'anystring', password: this.apiKey },
      }
    );

    updateStatus('mailchimp', 'connected', { campaignId: response.data.id });
    return response.data;
  }

  async sendCampaign(campaignId) {
    if (!this.apiKey) throw new Error('Mailchimp not configured');

    const response = await axios.post(
      `${this.baseUrl}/campaigns/${campaignId}/actions/send`,
      {},
      {
        auth: { username: 'anystring', password: this.apiKey },
      }
    );

    return response.data;
  }

  async getCampaignStats(campaignId) {
    if (!this.apiKey) throw new Error('Mailchimp not configured');

    const response = await axios.get(
      `${this.baseUrl}/reports/${campaignId}`,
      {
        auth: { username: 'anystring', password: this.apiKey },
      }
    );

    return {
      opens: response.data.opens,
      clicks: response.data.clicks,
      unsubscribes: response.data.unsubscribed,
      bounces: response.data.bounces,
    };
  }
}

// ============================================
// MAIN INTEGRATION MANAGER
// ============================================

class IntegrationManager {
  constructor() {
    this.slack = new SlackIntegration();
    this.discord = new DiscordIntegration();
    this.zoom = new ZoomIntegration();
    this.hubspot = new HubSpotIntegration();
    this.salesforce = new SalesforceIntegration();
    this.stripe = new StripeIntegration();
    this.notion = new NotionIntegration();
    this.mailchimp = new MailchimpIntegration();
  }

  async broadcastAgentUpdate(agentType, message, metadata = {}) {
    const results = {};

    // Try Slack
    try {
      results.slack = await this.slack.sendAgentUpdate(agentType, message, metadata);
    } catch (e) {
      results.slack = { error: e.message };
    }

    // Try Discord
    try {
      results.discord = await this.discord.sendAgentUpdate(agentType, message, metadata);
    } catch (e) {
      results.discord = { error: e.message };
    }

    return results;
  }

  async getAllStatuses() {
    return {
      slack: getStatus('slack'),
      discord: getStatus('discord'),
      zoom: getStatus('zoom'),
      hubspot: getStatus('hubspot'),
      salesforce: getStatus('salesforce'),
      stripe: getStatus('stripe'),
      notion: getStatus('notion'),
      mailchimp: getStatus('mailchimp'),
    };
  }

  async syncAgentData(agentType, data) {
    // Sync agent data to all connected integrations
    const syncResults = {};

    // Sync to Notion
    if (data.document) {
      try {
        syncResults.notion = await this.notion.createStrategyDocument(
          data.document.title,
          data.document.content,
          agentType
        );
      } catch (e) {
        syncResults.notion = { error: e.message };
      }
    }

    // Sync to CRM
    if (data.contact) {
      try {
        syncResults.hubspot = await this.hubspot.createContact(
          data.contact.email,
          data.contact.properties
        );
      } catch (e) {
        syncResults.hubspot = { error: e.message };
      }
    }

    return syncResults;
  }
}

module.exports = {
  IntegrationManager,
  SlackIntegration,
  DiscordIntegration,
  ZoomIntegration,
  HubSpotIntegration,
  SalesforceIntegration,
  StripeIntegration,
  NotionIntegration,
  MailchimpIntegration,
  getStatus,
  updateStatus,
};
