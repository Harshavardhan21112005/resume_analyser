import { GlassPanel } from './GlassPanel.jsx';

/**
 * Two columns of cards: suggestions vs improvements (weak areas).
 */
export function SuggestionCards({ suggestions = [], improvements = [] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <GlassPanel className="p-5">
        <h3 className="text-sm font-semibold text-sky-200">Actionable suggestions</h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-200">
          {suggestions.length === 0 && <li className="text-slate-500">No suggestions returned.</li>}
          {suggestions.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </GlassPanel>
      <GlassPanel className="p-5">
        <h3 className="text-sm font-semibold text-violet-200">Areas to strengthen</h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-200">
          {improvements.length === 0 && <li className="text-slate-500">No weak areas listed.</li>}
          {improvements.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </GlassPanel>
    </div>
  );
}
