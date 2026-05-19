import { GoogleGenAI } from '@google/genai';

let _client;
function getClient() {
  if (!_client) _client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return _client;
}

/**
 * Call Gemini Flash (fast) or Pro (reasoning) and return text.
 * @param {string} prompt
 * @param {'flash'|'pro'} model
 * @param {object} options  - systemInstruction, temperature, maxTokens
 */
export async function gemini(prompt, model = 'flash', options = {}) {
  const client = getClient();
  const modelId = model === 'pro'
    ? 'gemini-2.5-pro-preview-05-06'
    : 'gemini-2.0-flash';

  const config = {
    model: modelId,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature:     options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens   ?? 2048,
    },
  };

  if (options.systemInstruction) {
    config.systemInstruction = { parts: [{ text: options.systemInstruction }] };
  }

  const result = await client.models.generateContent(config);
  return result.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

/**
 * Stream Gemini response, calling onChunk for each text delta.
 */
export async function geminiStream(prompt, onChunk, model = 'flash', options = {}) {
  const client  = getClient();
  const modelId = model === 'pro' ? 'gemini-2.5-pro-preview-05-06' : 'gemini-2.0-flash';

  const stream = await client.models.generateContentStream({
    model: modelId,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: options.temperature ?? 0.7 },
  });

  let full = '';
  for await (const chunk of stream) {
    const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    full += text;
    onChunk(text);
  }
  return full;
}

/**
 * Use Gemini URL-context grounding to fetch + analyze a live web URL.
 */
export async function geminiWithUrl(url, prompt, model = 'flash') {
  const client = getClient();
  const result = await client.models.generateContent({
    model: model === 'pro' ? 'gemini-2.5-pro-preview-05-06' : 'gemini-2.0-flash',
    contents: [{
      role: 'user',
      parts: [
        { text: prompt },
        { fileData: { mimeType: 'text/html', fileUri: url } },
      ],
    }],
    tools: [{ urlContext: {} }],
  });
  return result.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}
