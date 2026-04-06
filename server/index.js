/**
 * Entry point: Express API for resume analysis, AI rewrite, and PDF export.
 * Stateless — no DB; each request carries its own files/body.
 */
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import analyzeRoutes from './routes/analyzeRoutes.js';
import improveRoutes from './routes/improveRoutes.js';
import pdfRoutes from './routes/pdfRoutes.js';
import { errorMiddleware } from './middlewares/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Allow Vite dev server to call the API (adjust origin in production if needed).
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: false,
  })
);

// Needed for POST /generate-pdf JSON body.
app.use(express.json({ limit: '2mb' }));

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    ai: {
      AI_PROVIDER: process.env.AI_PROVIDER || 'auto',
      ollama_url: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
    },
  });
});

// Bare paths (used when Vite dev proxy rewrites /api → root).
app.use('/analyze', analyzeRoutes);
app.use('/improve', improveRoutes);
app.use('/generate-pdf', pdfRoutes);

// Same routes under /api so production SPA (fetch '/api/...') hits the server directly.
app.use('/api/analyze', analyzeRoutes);
app.use('/api/improve', improveRoutes);
app.use('/api/generate-pdf', pdfRoutes);

// After `npm run build` in /client, serve SPA + keep API on same origin (production).
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(dist));
  app.get(/^(?!\/(api\/|analyze|improve|generate-pdf|health)).*/, (req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Resume API listening on http://localhost:${PORT}`);
});
