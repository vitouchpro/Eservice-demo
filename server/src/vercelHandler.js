// ▲ Vercel serverless handler — /api/* requests ellaam inga varum.
// Build-la esbuild idha oru single file-ah bundle pannum (server/src/.vercel-build/handler.mjs).
// Local / Docker-la server/src/server.js dhaan use aagum.
import app from './app.js';
import { ensureTemplatesSeeded } from './services/templateService.js';
import { ensureDefaultClauses } from './services/clauseService.js';

// Cold start-la oru dhadava mattum templates & clauses ready pannrom
let ready = null;
function prepare() {
  if (!ready) {
    ready = (async () => {
      await ensureTemplatesSeeded();
      await ensureDefaultClauses();
    })().catch((err) => {
      ready = null; // Adutha request-la thirumba try pannum
      throw err;
    });
  }
  return ready;
}

export default async function handler(req, res) {
  try {
    await prepare();
  } catch (err) {
    console.error('Startup failed:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'Server is starting, please retry' }));
  }
  return app(req, res);
}
