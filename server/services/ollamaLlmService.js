import { parseAiJson } from '../utils/parseAiJson.js';

function baseUrl() {
  return (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
}

export function ollamaModel() {
  return process.env.OLLAMA_MODEL || 'llama3.2';
}

/**
 * Quick probe so "auto" mode can prefer local Ollama without slowing every request much.
 */
export async function isOllamaReachable() {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 1200);
  try {
    const r = await fetch(`${baseUrl()}/api/tags`, { signal: ctrl.signal });
    return r.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Native Ollama /api/chat with JSON format (no cloud API key required).
 */
export async function chatJsonOllama(systemPrompt, userContent) {
  const res = await fetch(`${baseUrl()}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ollamaModel(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      format: 'json',
      stream: false,
      options: { temperature: 0.35 },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    const err = new Error(
      `Ollama error (${res.status}): ${text.slice(0, 200)}. Is the model pulled? Try: ollama pull ${ollamaModel()}`
    );
    err.status = 502;
    throw err;
  }

  const data = await res.json();
  const raw = data.message?.content;
  return parseAiJson(raw);
}
