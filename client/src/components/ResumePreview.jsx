/**
 * Read-only preview of improved resume JSON (mirrors PDF sections).
 */
export function ResumePreview({ data }) {
  if (!data) return null;
  const c = data.contact || {};

  return (
    <div className="space-y-6 rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-slate-100 shadow-inner">
      <header className="border-b border-white/10 pb-4">
        {c.name && <h2 className="text-2xl font-bold text-white">{c.name}</h2>}
        <p className="mt-1 text-sm text-slate-400">
          {[c.email, c.phone, c.location].filter(Boolean).join(' · ')}
        </p>
      </header>

      {data.summary && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">Summary</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{data.summary}</p>
        </section>
      )}

      {data.skills?.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">Skills</h3>
          <p className="mt-2 text-sm text-slate-200">{data.skills.join(' · ')}</p>
        </section>
      )}

      {data.experience?.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">Experience</h3>
          <div className="mt-3 space-y-4">
            {data.experience.map((exp, i) => (
              <div key={i}>
                <p className="font-semibold text-slate-100">
                  {[exp.title, exp.company].filter(Boolean).join(' — ')}
                </p>
                {exp.dates && <p className="text-xs text-slate-500">{exp.dates}</p>}
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-200">
                  {(exp.bullets || []).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education?.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">Education</h3>
          <div className="mt-3 space-y-2 text-sm">
            {data.education.map((ed, i) => (
              <div key={i}>
                <p className="font-medium text-slate-100">
                  {[ed.degree, ed.institution].filter(Boolean).join(', ')}
                </p>
                {ed.dates && <p className="text-xs text-slate-500">{ed.dates}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
