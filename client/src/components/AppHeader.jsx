import { Link } from 'react-router-dom';

export function AppHeader() {
  return (
    <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <Link to="/" className="text-lg font-bold tracking-tight text-white transition hover:text-sky-200">
          AI Resume Analyzer
        </Link>
        <p className="text-sm text-slate-400">Match. Optimize. Download — all in one flow.</p>
      </div>
      <nav className="flex gap-3 text-sm">
        <Link
          to="/"
          className="rounded-lg border border-white/10 px-3 py-1.5 text-slate-300 transition hover:border-white/20 hover:text-white"
        >
          Home
        </Link>
      </nav>
    </header>
  );
}
