/**
 * Simple loading indicator — keeps UX responsive while OpenAI works.
 */
export function Spinner({ label = 'Working…' }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-sky-400"
        aria-hidden
      />
      <p className="text-sm text-slate-300">{label}</p>
    </div>
  );
}
