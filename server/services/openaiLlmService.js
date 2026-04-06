import OpenAI from 'openai';
import { parseAiJson } from '../utils/parseAiJson.js';
import { mapOpenAIError } from '../utils/openaiErrors.js';

let _client;
function getClient() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw Object.assign(new Error('OPENAI_API_KEY is not configured'), { status: 503 });
  }
  if (!_client) _client = new OpenAI({ apiKey: key });
  return _client;
}

function model() {
  return process.env.OPENAI_MODEL || 'gpt-4o-mini';
}

/**
 * OpenAI Chat Completions with JSON mode.
 */
export async function chatJsonOpenAI(systemPrompt, userContent) {
  try {
    const completion = await getClient().chat.completions.create({
      model: model(),
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    return parseAiJson(raw);
  } catch (err) {
    const httpStatus = err?.status ?? err?.response?.status;
    if (httpStatus != null) throw mapOpenAIError(err);
    throw err;
  }
}
