// Background function (up to 15 minutes): calls Gemini and stores the result.
import { store, workerSecret, callGemini, friendlyError } from '../lib/render-shared.mjs';

export default async (req) => {
  if (req.headers.get('x-render-secret') !== workerSecret()) return;
  const { id } = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return;

  const s = store();
  const input = await s.get(`jobs/${id}/input`, { type: 'json' });
  if (!input) return;
  try {
    const img = await callGemini({ prompt: input.prompt, imageB64: input.data, mime: input.mime });
    await s.setJSON(`jobs/${id}/result`, img);
    await s.setJSON(`jobs/${id}/status`, { state: 'done', at: Date.now() });
  } catch (e) {
    console.error('render failed', e?.status, e?.message);
    await s.setJSON(`jobs/${id}/status`, { state: 'error', message: friendlyError(e), detail: `${e?.status || ''} ${String(e?.message || '').slice(0, 300)}`, at: Date.now() });
  } finally {
    await s.delete(`jobs/${id}/input`); // the homeowner's photo is not kept
  }
};
