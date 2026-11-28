// ▲ Vercel serverless entry — /api/* requests ellaam inga varum.
// Local / Docker-la server/src/server.js dhaan use aagum (idhu Vercel-ku mattum).
import app from '../server/src/app.js';
import { ensureTemplatesSeeded } from '../server/src/services/templateService.js';
import { ensureDefaultClauses } from '../server/src/services/clauseService.js';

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
    return res.end(JSON.stringify({ message: 'Server starting failed', detail: err.message }));
  }
  return app(req, res);
}
