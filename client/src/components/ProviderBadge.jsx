/**
 * Shows which backend engine produced the result (offline / Ollama / OpenAI).
 */
export function ProviderBadge({ provider }) {
  if (!provider) return null;
  const map = {
    heuristic: { label: 'Offline engine', sub: 'Keyword match — no API key or cloud' },
    ollama: { label: 'Local Ollama', sub: 'Model running on your computer' },
    openai: { label: 'OpenAI', sub: 'Cloud model' },
  };
  const m = map[provider] || { label: String(provider), sub: '' };
  return (
    <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-left">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">{m.label}</p>
      {m.sub && <p className="mt-0.5 text-xs text-slate-400">{m.sub}</p>}
    </div>
  );
}
