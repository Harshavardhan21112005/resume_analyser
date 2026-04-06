/**
 * Turns OpenAI SDK errors into short, actionable messages for the UI.
 * (Raw messages often mention "429" and billing URLs — users think the app is broken.)
 */

function isQuotaOrBillingMessage(text) {
  if (!text) return false;
  return (
    /exceeded your current quota/i.test(text) ||
    /insufficient[_ ]quota/i.test(text) ||
    /billing/i.test(text) ||
    /plan and billing/i.test(text)
  );
}

/**
 * @param {unknown} err - caught exception from OpenAI client
 * @returns {Error & { status?: number }}
 */
export function mapOpenAIError(err) {
  const status = err?.status ?? err?.response?.status;
  const msg = typeof err?.message === 'string' ? err.message : String(err ?? 'OpenAI request failed');

  // 429 can mean "out of money" OR "too many requests per minute"
  if (status === 429) {
    if (isQuotaOrBillingMessage(msg)) {
      const e = new Error(
        'OpenAI account has no usable quota. Add billing or credits in your OpenAI account (platform.openai.com → Billing), then try again. Free tier keys may also hit hard limits.'
      );
      e.status = 503;
      return e;
    }
    const e = new Error(
      'OpenAI rate limit: too many requests in a short time. Wait a minute and try again.'
    );
    e.status = 429;
    return e;
  }

  if (status === 401) {
    const e = new Error(
      'OpenAI rejected the API key (invalid or revoked). Check OPENAI_API_KEY in server/.env'
    );
    e.status = 401;
    return e;
  }

  if (status === 403) {
    const e = new Error(
      'OpenAI access denied for this key or model. Check model name (OPENAI_MODEL) and account permissions.'
    );
    e.status = 403;
    return e;
  }

  const e = new Error(msg.length > 200 ? `${msg.slice(0, 200)}…` : msg);
  e.status = status && status >= 400 && status < 600 ? status : 502;
  return e;
}
