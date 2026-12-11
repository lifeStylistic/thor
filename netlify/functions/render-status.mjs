// GET /api/render-status?id=...: reports progress; hands over the finished image once, then deletes it.
import { store, json } from '../lib/render-shared.mjs';

export default async (req) => {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'Bad request' }, 400);
  const s = store();
  const status = await s.get(`jobs/${id}/status`, { type: 'json' });
  if (!status) return json({ state: 'missing' }, 404);
  if (status.state === 'working' && Date.now() - status.at > 3 * 60 * 1000) {
    return json({ state: 'error', message: 'This is taking too long. Please try again.' });
  }
  if (status.state !== 'done') return json(status);
  const img = await s.get(`jobs/${id}/result`, { type: 'json' });
  await Promise.all([s.delete(`jobs/${id}/result`), s.delete(`jobs/${id}/status`)]);
  if (!img) return json({ state: 'missing' }, 404);
  return json({ state: 'done', image: `data:${img.mime};base64,${img.data}` });
};
