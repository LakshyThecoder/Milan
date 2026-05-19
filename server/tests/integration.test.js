/**
 * ApexOS Integration Tests
 * 
 * Run: npm test (from server/ directory)
 * 
 * Tests cover:
 * - Health endpoint
 * - Authentication flow
 * - Agent CRUD operations
 * - Chat functionality
 * - Error handling
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/index.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const API_URL = process.env.API_URL || 'http://localhost:3001';

describe('ApexOS API Integration Tests', () => {
  let authToken = null;
  let userId = null;
  let agentId = null;
  
  // Test user credentials
  const testUser = {
    email: `test-${Date.now()}@example.com`,
    password: 'TestPassword123!',
    name: 'Test User',
    company: 'Test Corp'
  };

  describe('Health Check', () => {
    it('GET /health - should return healthy status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.status).toBe('ok');
      expect(res.body.healthy).toBe(true);
      expect(res.body.ready).toBe(true);
      expect(res.body.checks).toHaveProperty('database');
      expect(res.body.checks).toHaveProperty('vultr');
      expect(res.body.checks).toHaveProperty('gemini');
    });

    it('GET /health - should include latency metrics', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      // If services are configured, they should have latency
      if (res.body.checks.database.status === 'ok') {
        expect(typeof res.body.checks.database.latency).toBe('number');
      }
    });
  });

  describe('Authentication', () => {
    it('POST /api/auth/register - should create new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(200);

      expect(res.body.token).toBeDefined();
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(testUser.email);
      expect(res.body.user.name).toBe(testUser.name);
      
      authToken = res.body.token;
      userId = res.body.user.id;
    });

    it('POST /api/auth/register - should reject duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(400);

      expect(res.body.error).toContain('already exists');
    });

    it('POST /api/auth/login - should authenticate user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(testUser.email);
    });

    it('POST /api/auth/login - should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        })
        .expect(400);

      expect(res.body.error).toContain('Invalid');
    });

    it('GET /api/auth/me - should return current user', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.id).toBe(userId);
      expect(res.body.email).toBe(testUser.email);
    });

    it('GET /api/auth/me - should reject without token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(res.body.error).toContain('token');
    });
  });

  describe('Agent Management', () => {
    it('POST /api/agents/create - should create agents', async () => {
      const res = await request(app)
        .post('/api/agents/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          selectedAgents: ['ceo', 'cmo'],
          businessDescription: 'We are a B2B SaaS startup helping remote teams'
        })
        .expect(200);

      expect(res.body.agents).toHaveLength(2);
      expect(res.body.agents[0].type).toBe('ceo');
      expect(res.body.agents[0].email).toContain('@');
      expect(res.body.agents[0].status).toBe('active');
      
      agentId = res.body.agents[0].id;
    });

    it('GET /api/agents - should list user agents', async () => {
      const res = await request(app)
        .get('/api/agents')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.agents).toBeInstanceOf(Array);
      expect(res.body.agents.length).toBeGreaterThan(0);
    });

    it('GET /api/agents/:agentId - should get specific agent', async () => {
      const res = await request(app)
        .get(`/api/agents/${agentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.id).toBe(agentId);
      expect(res.body.type).toBe('ceo');
    });

    it('GET /api/agents/:agentId - should 404 for non-existent agent', async () => {
      const res = await request(app)
        .get('/api/agents/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(res.body.error).toContain('not found');
    });
  });

  describe('Agent Chat', () => {
    it('POST /api/agents/:agentId/chat - should get AI response', async () => {
      const res = await request(app)
        .post(`/api/agents/${agentId}/chat`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: 'What is our strategy?' })
        .expect(200);

      expect(res.body.response).toBeDefined();
      expect(res.body.response.length).toBeGreaterThan(0);
      expect(res.body.message).toBeDefined();
      expect(res.body.message.from).toBe('agent');
    }, 30000); // 30s timeout for AI generation

    it('POST /api/agents/:agentId/chat - should persist messages', async () => {
      // Send a message
      await request(app)
        .post(`/api/agents/${agentId}/chat`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: 'Test message for persistence' })
        .expect(200);

      // Check inbox
      const res = await request(app)
        .get('/api/messages')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const hasTestMessage = res.body.messages.some(
        m => m.content.includes('Test message for persistence')
      );
      expect(hasTestMessage).toBe(true);
    }, 30000);
  });

  describe('Tasks', () => {
    it('POST /api/tasks - should create task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          agentId,
          title: 'Test task',
          description: 'This is a test task',
          priority: 'high'
        })
        .expect(200);

      expect(res.body.title).toBe('Test task');
      expect(res.body.status).toBe('pending');
      expect(res.body.priority).toBe('high');
    });

    it('GET /api/tasks - should list tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.tasks).toBeInstanceOf(Array);
    });
  });

  describe('Dashboard', () => {
    it('GET /api/dashboard - should return dashboard data', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.stats).toBeDefined();
      expect(res.body.stats.agents).toBeGreaterThanOrEqual(0);
      expect(res.body.recentTasks).toBeDefined();
      expect(res.body.recentMessages).toBeDefined();
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limits', async () => {
      // Make 35 rapid requests (limit is 30/min)
      const requests = Array(35).fill().map(() => 
        request(app)
          .get('/health')
      );

      const responses = await Promise.all(requests);
      
      // Some should be rate limited
      const hasRateLimit = responses.some(r => r.status === 429);
      expect(hasRateLimit).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should return proper error for invalid JSON', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should handle missing required fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@test.com' }) // missing password, name
        .expect(400);

      expect(res.body.error).toBeDefined();
    });
  });

  // Cleanup
  afterAll(async () => {
    // Clean up test data
    if (userId) {
      await prisma.message.deleteMany({ where: { userId } });
      await prisma.task.deleteMany({ where: { userId } });
      await prisma.agent.deleteMany({ where: { userId } });
      await prisma.user.deleteMany({ where: { id: userId } });
    }
    await prisma.$disconnect();
  });
});
