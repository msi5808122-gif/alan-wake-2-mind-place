import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeAndCategorizeNote,
  classifyCabinetRecord,
  discoverAiCourseBridges,
  semanticVaultQuery,
} from './server/geminiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  app.post('/api/ai/analyze-note', async (req, res) => {
    try {
      const { title, content, preferredCourse, existingChapters } = req.body ?? {};
      if (!title || !content) {
        res.status(400).json({ error: 'Both note title and content are required.' });
        return;
      }
      const result = await analyzeAndCategorizeNote({
        title: String(title),
        content: String(content),
        preferredCourse: preferredCourse ? String(preferredCourse) : undefined,
        existingChapters: Array.isArray(existingChapters) ? existingChapters : [],
      });
      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode || err.status || 500;
      res.status(status).json({ error: err.message || 'Failed to analyze note with Gemini AI.' });
    }
  });

  app.post('/api/ai/query', async (req, res) => {
    try {
      const { query, chapters } = req.body ?? {};
      if (!query || typeof query !== 'string') {
        res.status(400).json({ error: 'Search query is required.' });
        return;
      }
      const result = await semanticVaultQuery({
        query,
        chapters: Array.isArray(chapters) ? chapters : [],
      });
      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode || err.status || 500;
      res.status(status).json({ error: err.message || 'Semantic query failed.' });
    }
  });

  app.post('/api/ai/link-courses', async (req, res) => {
    try {
      const { chapters } = req.body ?? {};
      if (!Array.isArray(chapters) || chapters.length < 2) {
        res.status(400).json({ error: 'At least two chapters are required to discover bridges.' });
        return;
      }
      const result = await discoverAiCourseBridges(chapters);
      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode || err.status || 500;
      res.status(status).json({ error: err.message || 'Cross-course AI linking failed.' });
    }
  });

  app.post('/api/ai/classify-cabinet', async (req, res) => {
    try {
      const { title, content, preferredCourse } = req.body ?? {};
      if (!title || !content) {
        res.status(400).json({ error: 'Both record title and content are required.' });
        return;
      }
      const result = await classifyCabinetRecord({
        title: String(title),
        content: String(content),
        preferredCourse: preferredCourse ? String(preferredCourse) : undefined,
      });
      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode || err.status || 500;
      res.status(status).json({ error: err.message || 'Filing cabinet classification failed.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Mind Place server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Mind Place server:', err);
  process.exit(1);
});
