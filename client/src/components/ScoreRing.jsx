/**
 * Circular score visualization (0–100) with SVG stroke animation.
 */
export function ScoreRing({ score }) {
  const s = Math.min(100, Math.max(0, Number(score) || 0));
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (s / 100) * c;

  return (
    <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
      <svg className="-rotate-90 transform" width="160" height="160" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={r}
          stroke="url(#g)"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{Math.round(s)}</span>
        <span className="text-[10px] uppercase tracking-widest text-slate-400">Match</span>
      </div>
    </div>
  );
}
