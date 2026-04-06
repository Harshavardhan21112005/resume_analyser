import { useCallback, useState } from 'react';

/**
 * Drag-and-drop + click to pick a single PDF (resume).
 * Validates MIME/extension client-side before upload hits the API.
 */
export function UploadZone({ file, onFile, label = 'Resume PDF' }) {
  const [dragOver, setDragOver] = useState(false);

  const pickPdf = useCallback((f) => {
    if (!f) return;
    const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      alert('Please upload a PDF file only.');
      return;
    }
    onFile(f);
  }, [onFile]);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      pickPdf(e.dataTransfer.files?.[0]);
    },
    [pickPdf]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      className={`relative rounded-xl border-2 border-dashed px-4 py-8 text-center transition-all duration-200 ${
        dragOver
          ? 'border-sky-400 bg-sky-500/10 scale-[1.01]'
          : 'border-white/20 bg-white/5 hover:border-white/30'
      }`}
    >
      <input
        type="file"
        accept="application/pdf,.pdf"
        className="absolute inset-0 cursor-pointer opacity-0"
        onChange={(e) => pickPdf(e.target.files?.[0])}
      />
      <p className="text-sm font-medium text-slate-100">{label}</p>
      <p className="mt-1 text-xs text-slate-400">Drag & drop or click — PDF only</p>
      {file && (
        <p className="mt-3 truncate text-xs text-sky-300" title={file.name}>
          Selected: {file.name}
        </p>
      )}
    </div>
  );
}
