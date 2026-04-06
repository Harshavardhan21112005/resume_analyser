/**
 * OpenAI often wraps JSON in markdown fences. This strips them and parses safely.
 */
export function parseAiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response');
  }

  let text = rawText.trim();
  const fence = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/m;
  const match = text.match(fence);
  if (match) {
    text = match[1].trim();
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('AI returned invalid JSON');
  }
}
