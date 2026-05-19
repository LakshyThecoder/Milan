/**
 * Featherless AI Integration — 27,000+ Open-Source Models
 * 
 * Used as tertiary fallback when both Vultr and Gemini are unavailable.
 * Provides access to the largest collection of open-source LLMs.
 * 
 * API: https://api.featherless.ai/v1/chat/completions
 * Models: 27,000+ including Mistral, Mixtral, Qwen, Phi, and more
 */

import fetch from 'node-fetch';

const BASE = 'https://api.featherless.ai/v1';

// High-quality models for specific tasks
export const FEATHERLESS_MODELS = {
  // Fast, efficient models
  fast: 'microsoft/Phi-3-mini-4k-instruct',
  
  // Balanced reasoning  
  balanced: 'mistralai/Mistral-7B-Instruct-v0.2',
  
  // Deep reasoning
  reasoning: 'meta-llama/Meta-Llama-3.1-70B-Instruct',
  
  // Code generation
  code: 'codellama/CodeLlama-34b-Instruct-hf',
  
  // Creative/content
  creative: 'Qwen/Qwen2.5-72B-Instruct',
};

function headers() {
  const key = process.env.FEATHERLESS_API_KEY;
  if (!key) throw new Error('FEATHERLESS_API_KEY not configured');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${key}`,
  };
}

export function routeModel(taskType = 'balanced') {
  return FEATHERLESS_MODELS[taskType] || FEATHERLESS_MODELS.balanced;
}

/* ── Core chat (non-streaming) ── */
export async function featherlessChat(messages, options = {}) {
  if (!process.env.FEATHERLESS_API_KEY) {
    throw new Error('FEATHERLESS_API_KEY not set');
  }
  
  const model = options.model || routeModel(options.task);
  
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model,
      messages,
      max_tokens: options.maxTokens ?? 2048,
      temperature: options.temperature ?? 0.7,
      stream: false,
    }),
  });
  
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Featherless inference ${res.status}: ${txt}`);
  }
  
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? '',
    model,
    usage: data.usage,
    provider: 'featherless',
  };
}

/* ── Streaming chat ── */
export async function featherlessChatStream(messages, onChunk, options = {}) {
  if (!process.env.FEATHERLESS_API_KEY) {
    throw new Error('FEATHERLESS_API_KEY not set');
  }
  
  const model = options.model || routeModel(options.task);
  
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      max_tokens: options.maxTokens ?? 2048,
      temperature: options.temperature ?? 0.7,
    }),
  });
  
  if (!res.ok) throw new Error(`Featherless stream ${res.status}`);
  
  let full = '';
  for await (const chunk of res.body) {
    const lines = chunk.toString().split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      const json = line.slice(6).trim();
      if (json === '[DONE]') continue;
      try {
        const parsed = JSON.parse(json);
        const text = parsed.choices?.[0]?.delta?.content ?? '';
        if (text) { full += text; onChunk(text); }
      } catch {}
    }
  }
  return { text: full, model, provider: 'featherless' };
}

/* ── Health check ── */
export async function checkFeatherlessHealth() {
  if (!process.env.FEATHERLESS_API_KEY) return { status: 'not_configured' };
  
  try {
    const start = Date.now();
    const res = await fetch(`${BASE}/models`, {
      headers: { 'Authorization': `Bearer ${process.env.FEATHERLESS_API_KEY}` },
    });
    
    if (res.ok) {
      return { status: 'ok', latency: Date.now() - start };
    }
    return { status: 'error', error: `HTTP ${res.status}` };
  } catch (err) {
    return { status: 'error', error: err.message };
  }
}

export default {
  chat: featherlessChat,
  chatStream: featherlessChatStream,
  routeModel,
  checkHealth: checkFeatherlessHealth,
  MODELS: FEATHERLESS_MODELS,
};
