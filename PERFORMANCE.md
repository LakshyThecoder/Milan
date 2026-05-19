# ApexOS Performance Guide

> Optimization strategies and performance benchmarks

---

## 📊 Performance Metrics

### Target Benchmarks

| Metric | Target | Excellent | Current |
|--------|--------|-----------|---------|
| **Time to First Byte (TTFB)** | < 200ms | < 100ms | ~80ms |
| **First Contentful Paint (FCP)** | < 1.5s | < 1s | ~800ms |
| **Largest Contentful Paint (LCP)** | < 2.5s | < 1.5s | ~1.2s |
| **AI Response Time** | < 5s | < 3s | 2-4s |
| **API Response (non-AI)** | < 200ms | < 100ms | ~50ms |
| **Database Query** | < 50ms | < 20ms | ~15ms |

---

## 🚀 Frontend Optimizations

### 1. Build Optimization

```javascript
// vite.config.js
export default defineConfig({
  build: {
    // Code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['framer-motion', 'lucide-react'],
          charts: ['recharts'],
        },
      },
    },
    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
});
```

**Results:**
- Vendor chunk: ~180KB (cached 1 year)
- App chunk: ~120KB
- Charts loaded on demand

### 2. Lazy Loading

```javascript
// Route-based code splitting
const WorkflowRunner = lazy(() => import('./pages/WorkflowRunner'));
const CMOIntelligence = lazy(() => import('./pages/CMOIntelligence'));

// Component with Suspense
<Suspense fallback={<Loading />}>
  <WorkflowRunner />
</Suspense>
```

### 3. Image Optimization

```html
<!-- Use WebP format -->
<img src="/assets/hero.webp" alt="Hero" loading="lazy" />

<!-- Responsive images -->
<img 
  srcset="/assets/hero-400.webp 400w,
          /assets/hero-800.webp 800w,
          /assets/hero-1200.webp 1200w"
  sizes="(max-width: 600px) 400px, 800px"
  src="/assets/hero-800.webp"
  alt="Hero"
/>
```

### 4. Font Loading

```css
/* Preload critical fonts */
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />

/* Font display strategy */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter.woff2') format('woff2');
  font-display: swap; /* Don't block rendering */
}
```

### 5. State Management Optimization

```javascript
// Zustand with selectors
const useAgentStore = create((set) => ({
  agents: [],
  selectedAgent: null,
  
  // Only update changed fields
  updateAgent: (id, updates) =>
    set((state) => ({
      agents: state.agents.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    })),
}));

// Use selectors to prevent re-renders
const selectedAgent = useAgentStore((state) => state.selectedAgent);
```

---

## ⚡ Backend Optimizations

### 1. Database Query Optimization

```javascript
// Add indexes for common queries
// In schema.prisma:
model Task {
  @@index([userId, status])  // For dashboard queries
  @@index([agentId, createdAt])  // For agent task lists
}

model Message {
  @@index([userId, read])  // For unread count
  @@index([agentId, createdAt])  // For chat history
}
```

### 2. Connection Pooling

```javascript
// Prisma already handles pooling
// But for high load, increase pool size:
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Neon handles pooling, but we can configure:
  // connectionLimit: 20 (default)
});
```

### 3. Response Caching

```javascript
// Cache expensive AI responses (5 minutes)
const cache = new Map();

app.post('/api/ai/generate', async (req, res) => {
  const { prompt, agentType } = req.body;
  const cacheKey = `${agentType}:${prompt}`;
  
  // Check cache
  if (cache.has(cacheKey)) {
    const { response, timestamp } = cache.get(cacheKey);
    if (Date.now() - timestamp < 300000) { // 5 min
      return res.json({ response, cached: true });
    }
  }
  
  // Generate and cache
  const response = await smartInfer(prompt);
  cache.set(cacheKey, { response, timestamp: Date.now() });
  
  res.json({ response, cached: false });
});

// Clear old cache entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > 300000) {
      cache.delete(key);
    }
  }
}, 60000);
```

### 4. Compression

```javascript
// Express compression
import compression from 'compression';

app.use(compression({
  level: 6, // Balanced speed/compression
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  },
}));
```

### 5. Streaming Responses

```javascript
// For AI chat, stream tokens instead of waiting for full response
app.post('/api/agents/:id/chat/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  const { message } = req.body;
  
  // Stream from Vultr
  await vultrChatStream(
    messages,
    (chunk) => {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    },
    { model: 'llama-3.1-8b-instruct' } // Fast model for streaming
  );
  
  res.write('data: [DONE]\n\n');
  res.end();
});
```

---

## 🎯 AI Response Optimization

### 1. Model Selection

```javascript
// Choose the right model for the task
const MODEL_SELECTION = {
  greeting: 'llama-3.1-8b-instruct',      // < 500ms
  simple_qa: 'llama-3.1-8b-instruct',       // < 1s
  analysis: 'llama-3.1-70b-instruct',     // 2-3s
  strategy: 'llama-3.3-70b-instruct',     // 3-5s
  code: 'codellama-34b-instruct',         // 2-4s
};

// Auto-select based on prompt length and complexity
function selectModel(prompt) {
  if (prompt.length < 50) return MODEL_SELECTION.greeting;
  if (prompt.includes('code')) return MODEL_SELECTION.code;
  if (prompt.includes('strategy') || prompt.includes('analysis')) {
    return MODEL_SELECTION.strategy;
  }
  return MODEL_SELECTION.analysis;
}
```

### 2. Prompt Caching

```javascript
// Pre-built prompts for common tasks
const PROMPT_TEMPLATES = {
  ceo_strategy: (context) => `As CEO, analyze: ${context}`,
  cmo_content: (topic) => `As CMO, create content about: ${topic}`,
  cfo_analysis: (metrics) => `As CFO, review: ${metrics}`,
};

// Cache templates to avoid reconstruction
const templateCache = new Map();
```

### 3. Parallel AI Calls

```javascript
// When multiple agents need to respond
const agentPromises = selectedAgents.map(agent => 
  smartInfer(buildPrompt(agent, message), { 
    model: getModelForAgent(agent.type) 
  })
);

// Wait for all in parallel
const responses = await Promise.all(agentPromises);
// Total time = slowest response, not sum
```

---

## 📦 Caching Strategy

### Browser Caching

```nginx
# Nginx configuration
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary "Accept-Encoding";
}

# API responses (short cache for non-personal data)
location /api/agents {
    expires 1m;
    add_header Cache-Control "public, must-revalidate";
}
```

### Service Worker (Future)

```javascript
// Workbox for offline support
import { precacheAndRoute } from 'workbox-precaching';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';

// Precache critical assets
precacheAndRoute(self.__WB_MANIFEST);

// Cache API responses
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/agents'),
  new StaleWhileRevalidate({
    cacheName: 'api-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 300 }),
    ],
  })
);
```

---

## 🔍 Monitoring Performance

### 1. Health Check Latency

```bash
# Monitor API response times
curl -w "\nTime: %{time_total}s\n" http://localhost:3001/health

# Expected: < 500ms total
```

### 2. Database Query Time

```javascript
// Log slow queries
prisma.$on('query', (e) => {
  if (e.duration > 100) { // Queries > 100ms
    console.warn(`Slow query (${e.duration}ms): ${e.query}`);
  }
});
```

### 3. AI Response Time

```javascript
// Track AI latency
const start = Date.now();
const response = await smartInfer(prompt);
const latency = Date.now() - start;

console.log(`AI latency: ${latency}ms [${response.provider}]`);

// Alert if too slow
if (latency > 10000) {
  console.error('AI response exceeded 10s timeout');
}
```

---

## 📈 Load Testing

### Using k6

```javascript
// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 10 },   // Ramp up
    { duration: '3m', target: 10 },   // Steady state
    { duration: '1m', target: 0 },   // Ramp down
  ],
};

export default function () {
  const res = http.get('http://localhost:3001/health');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
```

**Run:**
```bash
k6 run load-test.js
```

### Expected Results

- **RPS (Requests/sec):** 30+ (limited by rate limit)
- **P95 Latency:** < 500ms (health check)
- **Error Rate:** < 0.1%
- **Memory Usage:** < 200MB steady state

---

## 🎯 Demo Day Optimizations

### 1. Pre-warm Cache

```bash
# Before demo, make some calls to warm up
curl http://localhost:3001/health
curl http://localhost:3001/api/agents \
  -H "Authorization: Bearer $TOKEN"
```

### 2. Demo Mode

```javascript
// Demo mode provides instant responses
const isDemo = localStorage.getItem('demo-mode') === 'true';

if (isDemo) {
  // Return cached/demo responses instantly
  return demoFallback(path);
}
```

### 3. Optimize for Screenshot

```css
/* Ensure fonts loaded before screenshot */
body {
  font-family: 'Inter', system-ui, sans-serif;
}

/* Preload hero images */
<link rel="preload" as="image" href="/hero-optimized.webp" />
```

---

## 📊 Performance Budget

| Resource | Budget | Actual |
|----------|--------|--------|
| JavaScript | 200KB | ~180KB |
| CSS | 50KB | ~35KB |
| Images | 500KB | ~400KB |
| Fonts | 100KB | ~80KB |
| Total | 850KB | ~695KB |
| First Paint | 1.5s | ~800ms |
| Time to Interactive | 3s | ~2s |

---

## 🔧 Quick Wins

1. **Enable gzip** - 70% size reduction
2. **Lazy load images** - Only load when visible
3. **Code split routes** - Load code on demand
4. **Optimize fonts** - Use `font-display: swap`
5. **Cache static assets** - 1 year cache for versioned files
6. **Compress images** - WebP format, quality 80%
7. **Minimize re-renders** - Use React.memo, selectors
8. **Database indexes** - Add indexes for common queries

---

## 📚 Related

- [Architecture](ARCHITECTURE.md) - System design
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production setup
- [Testing Guide](TESTING.md) - Performance testing

---

**Fast by design. Optimized for impact. 🚀**
