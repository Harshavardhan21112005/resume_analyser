/**
 * Reusable glassmorphism surface: blur + translucent border for premium feel.
 */
export function GlassPanel({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/5 shadow-2xl shadow-black/40 backdrop-blur-xl transition-shadow duration-300 hover:shadow-indigo-500/10 ${className}`}
    >
      {children}
    </div>
  );
}
