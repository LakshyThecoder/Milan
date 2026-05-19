import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Agent types and their configurations
export const AGENT_TYPES = {
  CEO: {
    id: 'ceo',
    name: 'CEO',
    fullName: 'Chief Executive Officer',
    color: '#8b5cf6', // Violet
    icon: 'Crown',
    description: 'Strategic vision, company direction, and executive decisions',
    capabilities: [
      'Strategic Planning',
      'OKR Management',
      'Investor Relations',
      'Board Reporting',
      'Company Vision',
      'Decision Frameworks',
      'Risk Assessment',
      'Partnership Strategy'
    ]
  },
  CFO: {
    id: 'cfo',
    name: 'CFO',
    fullName: 'Chief Financial Officer',
    color: '#10b981', // Emerald
    icon: 'TrendingUp',
    description: 'Financial planning, burn rate management, and fundraising',
    capabilities: [
      'Financial Modeling',
      'Burn Rate Analysis',
      'Fundraising Strategy',
      'Cap Table Management',
      'Budget Planning',
      'Revenue Forecasting',
      'Unit Economics',
      'Investor Decks'
    ]
  },
  CSO: {
    id: 'cso',
    name: 'CSO',
    fullName: 'Chief Sales Officer',
    color: '#f59e0b', // Amber
    icon: 'Target',
    description: 'Sales pipeline, revenue growth, and customer success',
    capabilities: [
      'Pipeline Management',
      'Sales Strategy',
      'Lead Scoring',
      'CRM Integration',
      'Customer Success',
      'Revenue Optimization',
      'Sales Enablement',
      'Forecasting'
    ]
  },
  CMO: {
    id: 'cmo',
    name: 'CMO',
    fullName: 'Chief Marketing Officer',
    color: '#3b82f6', // Blue
    icon: 'Megaphone',
    description: 'Marketing strategy, brand building, and growth campaigns',
    capabilities: [
      'Brand Strategy',
      'Content Marketing',
      'SEO Optimization',
      'Social Media',
      'Email Campaigns',
      'Ad Campaigns',
      'Analytics',
      'Competitor Analysis'
    ]
  },
  CTO: {
    id: 'cto',
    name: 'CTO',
    fullName: 'Chief Technology Officer',
    color: '#ec4899', // Pink
    icon: 'Cpu',
    description: 'Technical architecture, engineering teams, and tech strategy',
    capabilities: [
      'Tech Architecture',
      'Engineering Roadmap',
      'Hiring Plans',
      'Code Review',
      'Security Audit',
      'Infrastructure',
      'Tech Stack Decisions',
      'DevOps Strategy'
    ]
  }
};

// Generate agent email based on user email
export const generateAgentEmail = (userEmail, agentId) => {
  if (!userEmail) return null;
  const [localPart, domain] = userEmail.split('@');
  return `${agentId}.${localPart}@${domain}`;
};

// Generate all agent emails
export const generateAllAgentEmails = (userEmail) => {
  if (!userEmail) return {};
  return {
    ceo: generateAgentEmail(userEmail, 'ceo'),
    cfo: generateAgentEmail(userEmail, 'cfo'),
    cso: generateAgentEmail(userEmail, 'cso'),
    cmo: generateAgentEmail(userEmail, 'cmo'),
    cto: generateAgentEmail(userEmail, 'cto'),
  };
};

// Zustand store for agent state management
export const useAgentStore = create(
  persist(
    (set, get) => ({
      // User configuration
      userEmail: null,
      companyName: null,
      businessType: null,
      
      // Agent states
      agents: {
        ceo: { status: 'idle', lastActivity: null, tasks: [], emails: [] },
        cfo: { status: 'idle', lastActivity: null, tasks: [], emails: [] },
        cso: { status: 'idle', lastActivity: null, tasks: [], emails: [] },
        cmo: { status: 'idle', lastActivity: null, tasks: [], emails: [] },
        cto: { status: 'idle', lastActivity: null, tasks: [], emails: [] },
      },
      
      // Active collaboration sessions
      collaborations: [],
      
      // Notifications from agents
      notifications: [],
      
      // Integrations
      integrations: {
        slack: { connected: false, workspace: null },
        discord: { connected: false, server: null },
        zoom: { connected: false, account: null },
        notion: { connected: false, workspace: null },
        hubspot: { connected: false, portal: null },
        stripe: { connected: false, account: null },
        github: { connected: false, org: null },
        gcal: { connected: false, email: null },
      },
      
      // Setters
      setUserEmail: (email) => set({ userEmail: email }),
      setCompanyInfo: (name, type) => set({ companyName: name, businessType: type }),
      
      // Agent actions
      setAgentStatus: (agentId, status) => set((state) => ({
        agents: {
          ...state.agents,
          [agentId]: {
            ...state.agents[agentId],
            status,
            lastActivity: new Date().toISOString(),
          },
        },
      })),
      
      addAgentTask: (agentId, task) => set((state) => ({
        agents: {
          ...state.agents,
          [agentId]: {
            ...state.agents[agentId],
            tasks: [...state.agents[agentId].tasks, { ...task, id: Date.now(), createdAt: new Date().toISOString() }],
          },
        },
      })),
      
      completeAgentTask: (agentId, taskId) => set((state) => ({
        agents: {
          ...state.agents,
          [agentId]: {
            ...state.agents[agentId],
            tasks: state.agents[agentId].tasks.map((t) =>
              t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
            ),
          },
        },
      })),
      
      addAgentEmail: (agentId, email) => set((state) => ({
        agents: {
          ...state.agents,
          [agentId]: {
            ...state.agents[agentId],
            emails: [{ ...email, id: Date.now(), timestamp: new Date().toISOString() }, ...state.agents[agentId].emails],
          },
        },
      })),
      
      // Collaboration
      startCollaboration: (agents, topic) => {
        const collab = {
          id: Date.now(),
          agents,
          topic,
          startedAt: new Date().toISOString(),
          messages: [],
          status: 'active',
        };
        set((state) => ({
          collaborations: [...state.collaborations, collab],
        }));
        return collab.id;
      },
      
      addCollaborationMessage: (collabId, agentId, message) => set((state) => ({
        collaborations: state.collaborations.map((c) =>
          c.id === collabId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  { agentId, message, timestamp: new Date().toISOString() },
                ],
              }
            : c
        ),
      })),
      
      // Integration management
      connectIntegration: (integration, config) => set((state) => ({
        integrations: {
          ...state.integrations,
          [integration]: { ...state.integrations[integration], ...config, connected: true },
        },
      })),
      
      disconnectIntegration: (integration) => set((state) => ({
        integrations: {
          ...state.integrations,
          [integration]: { connected: false, workspace: null, server: null, account: null },
        },
      })),
      
      // Notifications
      addNotification: (notification) => set((state) => ({
        notifications: [
          { ...notification, id: Date.now(), timestamp: new Date().toISOString(), read: false },
          ...state.notifications,
        ].slice(0, 50), // Keep last 50
      })),
      
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      })),
      
      markAllNotificationsRead: () => set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      })),
      
      // Computed
      getActiveAgents: () => {
        const state = get();
        return Object.entries(state.agents).filter(([_, data]) => data.status === 'active');
      },
      
      getAgentEmails: () => {
        const state = get();
        return generateAllAgentEmails(state.userEmail);
      },
      
      getUnreadCount: () => {
        const state = get();
        return state.notifications.filter((n) => !n.read).length;
      },
    }),
    {
      name: 'csuite-agents-storage',
    }
  )
);
