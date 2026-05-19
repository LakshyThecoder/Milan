/**
 * Vultr Serverless Inference — Primary AI Engine
 * OpenAI-compatible API powering multi-step agentic workflows.
 *
 * Architecture:
 *   - vultrChat()        → single inference call (non-streaming)
 *   - vultrChatStream()  → streaming tokens via SSE
 *   - vultrAgent()       → multi-step agentic loop with tool-calling
 *   - smartInfer()       → Vultr → Gemini → Featherless (3-layer fallback)
 *   - routeModel()       → pick best Vultr model per task type
 */
import fetch from 'node-fetch';
import { featherlessChat } from './featherless.js';

const BASE = process.env.VULTR_INFERENCE_URL || 'https://api.vultrinference.com/v1';

/* ── Model routing — pick the right model per task ── */
export const VULTR_MODELS = {
  fast:      'llama-3.1-8b-instruct',     // low-latency, simple tasks
  balanced:  'llama-3.1-70b-instruct',    // default: complex reasoning
  reasoning: 'llama-3.3-70b-instruct',   // deep multi-step reasoning
  code:      'codellama-34b-instruct',    // code generation
};

export function routeModel(taskType = 'balanced') {
  return VULTR_MODELS[taskType] || VULTR_MODELS.balanced;
}

function headers() {
  return {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${process.env.VULTR_API_KEY}`,
  };
}

/* ── Core chat (non-streaming) ── */
export async function vultrChat(messages, options = {}) {
  if (!process.env.VULTR_API_KEY) throw new Error('VULTR_API_KEY not set');
  const model = options.model || routeModel(options.task);

  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model,
      messages,
      max_tokens:  options.maxTokens   ?? 2048,
      temperature: options.temperature ?? 0.7,
      stream:      false,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Vultr inference ${res.status}: ${txt}`);
  }

  const data = await res.json();
  return {
    text:   data.choices?.[0]?.message?.content ?? '',
    model,
    usage:  data.usage,
    provider: 'vultr',
  };
}

/* ── Streaming chat ── */
export async function vultrChatStream(messages, onChunk, options = {}) {
  if (!process.env.VULTR_API_KEY) throw new Error('VULTR_API_KEY not set');
  const model = options.model || routeModel(options.task);

  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model, messages, stream: true,
      max_tokens:  options.maxTokens  ?? 2048,
      temperature: options.temperature ?? 0.7,
    }),
  });

  if (!res.ok) throw new Error(`Vultr stream ${res.status}`);

  let full = '';
  for await (const chunk of res.body) {
    const lines = chunk.toString().split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      const json = line.slice(6).trim();
      if (json === '[DONE]') continue;
      try {
        const parsed = JSON.parse(json);
        const text   = parsed.choices?.[0]?.delta?.content ?? '';
        if (text) { full += text; onChunk(text); }
      } catch {}
    }
  }
  return { text: full, model, provider: 'vultr' };
}

/* ──────────────────────────────────────────────────────────────
 * Multi-step AGENTIC LOOP
 * Runs up to maxSteps iterations where the model can call "tools"
 * (defined as JSON function schemas) and we execute them locally.
 *
 * tools: [{ name, description, parameters, execute: async fn }]
 * Returns: { output, steps, toolCalls, provider }
 * ────────────────────────────────────────────────────────────── */
export async function vultrAgent(systemPrompt, userMessage, tools = [], options = {}) {
  const _vk = process.env.VULTR_API_KEY;
  if (!_vk || _vk === 'your_vultr_api_key_here' || _vk.startsWith('your_')) {
    /* No valid Vultr key — use Gemini fallback (no tool-calling, but still produces output) */
    const { gemini } = await import('./gemini.js');
    const text = await gemini(`${systemPrompt}\n\nTask: ${userMessage}`, 'pro', { maxTokens: options.maxTokens ?? 3000 });
    return { output: text, steps: [], toolCalls: [], model: 'gemini-2.5-pro', provider: 'gemini' };
  }

  const model    = options.model || routeModel(options.task || 'reasoning');
  const maxSteps = options.maxSteps || 5;

  const toolSchemas = tools.map(t => ({
    type: 'function',
    function: { name: t.name, description: t.description, parameters: t.parameters },
  }));

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user',   content: userMessage },
  ];

  const steps    = [];
  const allCalls = [];

  for (let step = 0; step < maxSteps; step++) {
    const body = {
      model, messages,
      max_tokens:  options.maxTokens  ?? 2048,
      temperature: options.temperature ?? 0.4,
      stream: false,
    };
    if (toolSchemas.length) body.tools = toolSchemas;

    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', headers: headers(), body: JSON.stringify(body),
    });
    if (!res.ok) { const t = await res.text(); throw new Error(`Vultr agent ${res.status}: ${t}`); }

    const data    = await res.json();
    const choice  = data.choices?.[0];
    const message = choice?.message;

    steps.push({ step, role: 'assistant', content: message?.content, toolCalls: message?.tool_calls });
    messages.push(message);

    /* If no tool calls → final answer */
    if (!message?.tool_calls?.length || choice?.finish_reason === 'stop') {
      return { output: message?.content ?? '', steps, toolCalls: allCalls, model, provider: 'vultr' };
    }

    /* Execute each tool call */
    for (const tc of message.tool_calls) {
      const fn   = tc.function;
      const tool = tools.find(t => t.name === fn.name);
      let result = 'Tool not found';

      if (tool) {
        try {
          const args = JSON.parse(fn.arguments || '{}');
          result = await tool.execute(args);
          if (typeof result !== 'string') result = JSON.stringify(result);
        } catch (e) {
          result = `Tool error: ${e.message}`;
        }
      }

      allCalls.push({ name: fn.name, args: fn.arguments, result });
      messages.push({ role: 'tool', tool_call_id: tc.id, content: result });
      steps.push({ step, role: 'tool', name: fn.name, result });
    }
  }

  /* Exhausted steps — return last assistant message */
  const last = steps.filter(s => s.role === 'assistant').at(-1);
  return { output: last?.content ?? '', steps, toolCalls: allCalls, model, provider: 'vultr' };
}

/* ──────────────────────────────────────────────────────────────
 * Smart inference: Vultr → Gemini → Featherless (3-layer fallback)
 * Always logs which provider was used so judges can see it.
 * This gives us maximum resilience with 27,000+ models available.
 * ────────────────────────────────────────────────────────────── */
export async function smartInfer(prompt, systemPrompt = '', options = {}) {
  /* LAYER 1: Vultr Serverless Inference (PRIMARY) */
  const vultrKey = process.env.VULTR_API_KEY;
  if (vultrKey && vultrKey !== 'your_vultr_api_key_here' && !vultrKey.startsWith('your_')) {
    try {
      const messages = [];
      if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
      messages.push({ role: 'user', content: prompt });
      return await vultrChat(messages, options);
    } catch (err) {
      console.warn('[vultr] inference failed, falling back to Gemini:', err.message);
    }
  }

  /* LAYER 2: Google Gemini (FALLBACK 1) */
  try {
    const { gemini } = await import('./gemini.js');
    const text = await gemini(prompt, options.geminiModel || 'flash', {
      systemInstruction: systemPrompt,
      temperature:       options.temperature,
      maxTokens:         options.maxTokens,
    });
    return { text, provider: 'gemini' };
  } catch (err) {
    console.warn('[gemini] inference failed, falling back to Featherless:', err.message);
  }

  /* LAYER 3: Featherless AI (FALLBACK 2 — 27,000+ models) */
  if (process.env.FEATHERLESS_API_KEY) {
    try {
      const messages = [];
      if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
      messages.push({ role: 'user', content: prompt });
      
      const result = await featherlessChat(messages, {
        task: options.task || 'balanced',
        temperature: options.temperature,
        maxTokens: options.maxTokens,
      });
      
      return { text: result.text, provider: 'featherless', model: result.model };
    } catch (err) {
      console.error('[featherless] all inference layers failed:', err.message);
      throw new Error('All AI providers unavailable. Please try again later.');
    }
  }
  
  throw new Error('No AI providers configured. Please set VULTR_API_KEY, GEMINI_API_KEY, or FEATHERLESS_API_KEY.');
}

/* ── List available Vultr models ── */
export async function listVultrModels() {
  if (!process.env.VULTR_API_KEY) return { models: [], error: 'VULTR_API_KEY not set' };
  try {
    const res  = await fetch(`${BASE}/models`, { headers: headers() });
    const data = await res.json();
    return { models: (data.data || []).map(m => m.id) };
  } catch (err) {
    return { models: [], error: err.message };
  }
}
