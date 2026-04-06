import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ResumeFlowProvider } from './hooks/useResumeFlow.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { PreviewPage } from './pages/PreviewPage.jsx';
import { ResultsPage } from './pages/ResultsPage.jsx';

/**
 * Top-level routing: Landing → Results (after analyze) → Preview (after improve).
 * ResumeFlowProvider wraps all routes so shared state survives navigation.
 */
function App() {
  return (
    <BrowserRouter>
      <ResumeFlowProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ResumeFlowProvider>
    </BrowserRouter>
  );
}

export default App;
