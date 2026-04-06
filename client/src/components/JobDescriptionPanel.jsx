import { useCallback, useState } from 'react';

/**
 * Job description: paste text and/or attach a JD PDF (server merges both).
 */
export function JobDescriptionPanel({
  value,
  onChange,
  jobPdfFile,
  onJobPdf,
}) {
  const [dragOver, setDragOver] = useState(false);

  const pickPdf = useCallback(
    (f) => {
      if (!f) return;
      const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        alert('Job description PDF must be a PDF file.');
        return;
      }
      onJobPdf(f);
    },
    [onJobPdf]
  );

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-200">Job description</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        placeholder="Paste the job posting here…"
        className="w-full resize-y rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none ring-0 transition focus:border-sky-400/60 focus:bg-black/30"
      />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pickPdf(e.dataTransfer.files?.[0]);
        }}
        className={`relative rounded-xl border border-dashed px-3 py-4 transition-colors ${
          dragOver ? 'border-sky-400 bg-sky-500/10' : 'border-white/15 bg-white/5'
        }`}
      >
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => pickPdf(e.target.files?.[0])}
        />
        <p className="text-center text-xs text-slate-400">
          Optional: upload job description as PDF
        </p>
        {jobPdfFile && (
          <p className="mt-2 truncate text-center text-xs text-sky-300" title={jobPdfFile.name}>
            {jobPdfFile.name}
          </p>
        )}
      </div>
    </div>
  );
}
