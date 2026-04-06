/**
 * Pill tags for missing keywords / skills.
 */
export function TagList({ items, emptyText = 'None flagged' }) {
  if (!items?.length) {
    return <p className="text-sm text-slate-500">{emptyText}</p>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t) => (
        <span
          key={t}
          className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-100 transition hover:border-amber-300/50"
        >
          {t}
        </span>
      ))}
    </div>
  );
}
