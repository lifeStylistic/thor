// POST /api/render: checks limits, stores the photo, starts the background worker.
import { randomUUID } from 'node:crypto';
import { env, store, json, sha, workerSecret, buildPrompt } from '../lib/render-shared.mjs';

const MAX_IMAGE_CHARS = 4_500_000; // ~3.3 MB JPEG after base64; the page sends ~0.3 MB

export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // Same-site requests only
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ error: 'Not allowed' }, 403);

  let b;
  try { b = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
  if (b.company) return json({ error: 'Bad request' }, 400); // honeypot

  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.image || ''));
  if (!m || m[2].length > MAX_IMAGE_CHARS) return json({ error: 'Please upload a JPEG or PNG photo under 3 MB.' }, 400);

  // Preview mode until GEMINI_API_KEY is set in Netlify
  if (!env('GEMINI_API_KEY')) return json({ demo: true });

  // Limits: per visitor per day, and per site per day
  const s = store();
  const day = new Date().toISOString().slice(0, 10);
  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
  const visitorKey = `limits/${day}/v-${sha(ip + ':' + workerSecret()).slice(0, 24)}`;
  const siteKey = `limits/${day}/site`;
  const perVisitor = Number(env('RENDER_PER_VISITOR', 3));
  const perDay = Number(env('RENDER_DAILY_LIMIT', 100));
  const [v, t] = await Promise.all([s.get(visitorKey, { type: 'json' }), s.get(siteKey, { type: 'json' })]);
  if ((v?.n || 0) >= perVisitor) return json({ error: `You've reached today's limit of ${perVisitor} concepts. Send your favorite to Kyle, or come back tomorrow.`, limit: true }, 429);
  if ((t?.n || 0) >= perDay) return json({ error: 'Our design assistant has reached its limit for today. Please try again tomorrow, or send your photo to Kyle directly.', limit: true }, 429);
  await Promise.all([s.setJSON(visitorKey, { n: (v?.n || 0) + 1 }), s.setJSON(siteKey, { n: (t?.n || 0) + 1 })]);

  const id = randomUUID();
  await s.setJSON(`jobs/${id}/input`, { mime: m[1], data: m[2], prompt: buildPrompt(b) });
  await s.setJSON(`jobs/${id}/status`, { state: 'working', at: Date.now() });

  // Hand off to the background worker (returns immediately with 202)
  const worker = new URL('/.netlify/functions/render-worker-background', req.url);
  await fetch(worker, { method: 'POST', headers: { 'content-type': 'application/json', 'x-render-secret': workerSecret() }, body: JSON.stringify({ id }) });

  return json({ id, remaining: perVisitor - (v?.n || 0) - 1 });
};
