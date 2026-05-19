# Contributing to ApexOS

> Guidelines for contributing to the AI C-Suite Platform

---

## 🤝 Welcome

Thank you for your interest in contributing to ApexOS! This document provides guidelines for contributing code, reporting issues, and improving documentation.

**Important:** This is a hackathon project for AI Agent Olympics @ Milan AI Week 2026. While we welcome contributions, the primary focus is on the hackathon submission.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Git
- API keys (see [API Setup Guide](API_SETUP_GUIDE.md))

### Development Setup

```bash
# 1. Fork and clone
git clone https://github.com/yourusername/apexos.git
cd apexos

# 2. Install frontend dependencies
npm install

# 3. Install backend dependencies
cd server && npm install && cd ..

# 4. Set up environment
cp .env.example .env.local
cp server/.env.example server/.env
# Edit both .env files with your API keys

# 5. Run database migrations
cd server
npx prisma migrate dev

# 6. Start development
# Terminal 1: Backend
cd server && npm run dev

# Terminal 2: Frontend
npm run dev
```

---

## 📋 Contribution Guidelines

### Code Style

#### JavaScript/React

```javascript
// Use ESLint + Prettier configuration
// 2 spaces indentation
// Semicolons required
// Single quotes for strings

// ✅ Good
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: 'John Doe',
  },
});

// ❌ Bad
const user=await prisma.user.create({
data:{
email:"user@example.com",
name:'John Doe'}})
```

#### Naming Conventions

```javascript
// Variables: camelCase
const userName = 'John';

// Functions: camelCase, verb-first
const getUserById = async (id) => { ... };
const validateInput = (data) => { ... };

// Components: PascalCase
const UserProfile = () => { ... };
const AgentDashboard = () => { ... };

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3;
const API_TIMEOUT = 5000;

// Database models: PascalCase, singular
model User { ... }
model Agent { ... }
```

### Git Workflow

#### Branch Naming

```bash
# Feature branches
feature/user-authentication
feature/agent-chat-streaming

# Bug fixes
fix/jwt-validation-error
fix/rate-limiting-bypass

# Documentation
docs/api-endpoint-updates

# Performance improvements
perf/ai-response-caching
```

#### Commit Messages

```
feat: add WebSocket support for real-time chat
fix: resolve JWT token expiration issue
docs: update API documentation with examples
test: add integration tests for agent creation
refactor: optimize database queries
perf: implement response caching for AI calls
```

**Format:**
```
<type>: <subject>

<body (optional)>

<footer (optional)>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting (no code change)
- `refactor`: Code restructuring
- `test`: Tests
- `chore`: Maintenance

### Pull Request Process

1. **Create branch** from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes** following code style

3. **Test your changes**
   ```bash
   cd server && npm test
   npm run build  # Verify build passes
   ```

4. **Commit** with clear messages
   ```bash
   git add .
   git commit -m "feat: add feature X"
   ```

5. **Push** to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create Pull Request** with:
   - Clear title
   - Description of changes
   - Link to related issue
   - Screenshots (if UI changes)
   - Test results

### PR Review Checklist

**For Authors:**
- [ ] Code follows style guide
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Build passes
- [ ] No console errors
- [ ] Security reviewed

**For Reviewers:**
- [ ] Code quality acceptable
- [ ] Tests pass
- [ ] No security issues
- [ ] Documentation accurate
- [ ] Performance acceptable

---

## 🐛 Reporting Issues

### Bug Reports

Use this template:

```markdown
**Description:**
Clear description of the bug

**Steps to Reproduce:**
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Environment:**
- OS: [e.g., macOS 13.0]
- Browser: [e.g., Chrome 120]
- Node.js: [e.g., 20.5.0]
- API: [e.g., Vultr, Gemini]

**Screenshots:**
If applicable

**Logs:**
```
Error messages or console output
```

**Additional Context:**
Any other relevant information
```

### Feature Requests

```markdown
**Feature Description:**
Clear description of the feature

**Problem It Solves:**
What issue does this address?

**Proposed Solution:**
How should it work?

**Alternatives Considered:**
Other approaches

**Additional Context:**
Mockups, examples, etc.
```

---

## 🧪 Testing

### Running Tests

```bash
# All tests
cd server && npm test

# With coverage
npm run test:coverage

# Watch mode
npm run test:watch

# Specific test
npm test -- tests/integration.test.js
```

### Writing Tests

```javascript
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/index.js';

describe('Feature: Agent Chat', () => {
  it('should respond to user message', async () => {
    const res = await request(app)
      .post('/api/agents/agent-id/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello' });
    
    expect(res.status).toBe(200);
    expect(res.body.response).toBeDefined();
  });
});
```

### Test Coverage Goals

- New features: 80%+ coverage
- Bug fixes: Include regression test
- Critical paths: 100% coverage

---

## 📝 Documentation

### Code Documentation

```javascript
/**
 * Send a message to an AI agent and get a response
 * @param {string} agentId - The agent ID to chat with
 * @param {string} message - The user's message
 * @param {Object} options - Additional options
 * @param {string} options.model - AI model to use
 * @returns {Promise<Object>} - Agent response and message metadata
 * @throws {404} - If agent not found
 * @throws {503} - If AI service unavailable
 */
async function chatWithAgent(agentId, message, options = {}) {
  // Implementation
}
```

### README Updates

When adding features, update:
- [ ] README.md - Feature list
- [ ] API_DOCUMENTATION.md - New endpoints
- [ ] ARCHITECTURE.md - If system design changes
- [ ] CHANGELOG.md - Release notes

---

## 🔐 Security

### Security Best Practices

- Never commit API keys or secrets
- Use environment variables
- Validate all inputs
- Sanitize outputs
- Follow OWASP guidelines
- Report vulnerabilities privately

### Security Review

Before submitting PR:
- [ ] No hardcoded secrets
- [ ] Input validation added
- [ ] SQL injection prevented (use Prisma)
- [ ] XSS prevention (output encoding)
- [ ] Rate limiting considered
- [ ] Authentication checked

---

## 🎯 Priority Areas

### High Priority

1. **Vultr Integration Enhancement**
   - More efficient model routing
   - Better fallback handling
   - Streaming improvements

2. **Performance Optimization**
   - Response caching
   - Database query optimization
   - Frontend bundle size

3. **Testing Coverage**
   - E2E tests
   - API integration tests
   - Load testing

### Medium Priority

1. **Additional Integrations**
   - More CRM connections
   - Additional communication channels

2. **UI/UX Improvements**
   - Accessibility
   - Mobile responsiveness
   - Dark/light mode toggle

3. **Documentation**
   - Tutorial videos
   - Interactive examples
   - Multi-language support

---

## 🏆 Recognition

Contributors will be:
- Listed in README.md (with permission)
- Mentioned in release notes
- Credited in documentation

---

## 📞 Contact

**Questions?**
- Open an issue
- Start a discussion
- Contact: [your-email@example.com]

**Hackathon Context:**
- Deadline: May 20, 2026
- Submission: Milan AI Week 2026
- Awards: Vultr, Gemini, Speechmatics, Enterprise Utility

---

## 📚 Resources

- [Architecture](ARCHITECTURE.md)
- [API Documentation](API_DOCUMENTATION.md)
- [Security Guide](SECURITY.md)
- [Testing Guide](TESTING.md)

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to ApexOS! 🚀**

*Built with ❤️ for the AI Agent Olympics*
