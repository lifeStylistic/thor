// Shared logic for the AI remodel preview.
// Settings (Netlify → Project configuration → Environment variables):
//   GEMINI_API_KEY        required to create real concepts (without it the tool runs in preview/demo mode)
//   GEMINI_IMAGE_MODEL    optional, default "gemini-nano-banana-3"
//   RENDER_DAILY_LIMIT    optional, renders per day for the whole site (default 100)
//   RENDER_PER_VISITOR    optional, renders per visitor per day (default 3)
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

export const env = (k, d) => {
  const v = (globalThis.Netlify?.env?.get?.(k)) ?? process.env[k];
  return v === undefined || v === '' ? d : v;
};

export const store = () => getStore({ name: 'ai-render', consistency: 'strong' });

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const sha = (s) => createHash('sha256').update(s).digest('hex');

// Secret shared between the start function and the background worker, derived from the
// API key so no extra setting is needed. Stops outsiders from calling the worker directly.
export const workerSecret = () => sha('thor-worker:' + (env('GEMINI_API_KEY', '') || 'demo'));

// --- Prompt: only whitelisted options reach the model ---------------------------------
const ROOMS = {
  bathroom: { label: 'bathroom', keep: 'Keep the toilet, tub or shower, and vanity in the same locations.' },
  kitchen: { label: 'kitchen', keep: 'Keep the sink, range, refrigerator and cabinet runs in the same locations.' },
  living: { label: 'living space', keep: 'Keep the fireplace, built-ins, doors and windows in the same locations.' },
};
const STYLES = {
  'warm-modern': 'warm modern: clean lines, warm white walls, natural white oak, soft matte finishes',
  classic: 'classic: timeless shaker-style cabinetry, subway or marble-look tile, polished traditional details',
  farmhouse: 'modern farmhouse: painted cabinetry, natural wood accents, textured handmade-look tile',
  spa: 'calm spa: light stone-look surfaces, minimal hardware, soft indirect lighting, uncluttered',
  northwest: 'Pacific Northwest: warm wood, slate and stone tones, deep green and charcoal accents',
};
const CABINET = { white: 'white cabinetry', wood: 'natural wood cabinetry', green: 'deep green painted cabinetry', charcoal: 'charcoal painted cabinetry', keep: '' };
const TILE = { light: 'light-toned tile', mid: 'mid-tone grey or greige tile', dark: 'dark-toned tile', keep: '' };
const METAL = { black: 'matte black fixtures and hardware', brass: 'brushed brass fixtures and hardware', chrome: 'polished chrome fixtures and hardware', nickel: 'brushed nickel fixtures and hardware', keep: '' };

export function buildPrompt(o) {
  const room = ROOMS[o.room] || ROOMS.bathroom;
  const style = STYLES[o.style] || STYLES['warm-modern'];
  const finishes = [CABINET[o.cabinet], TILE[o.tile], METAL[o.metal]].filter(Boolean);
  const notes = String(o.notes || '').replace(/[\r\n<>{}\[\]`]/g, ' ').slice(0, 200).trim();
  return [
    `Edit this photo of a ${room.label}. Show the same ${room.label} after a professional remodel in a ${style} style.`,
    'Keep exactly the same camera position, perspective, lens, room size and shape, walls, ceiling height, windows and doors.',
    room.keep,
    finishes.length ? `Use ${finishes.join(', ')}.` : '',
    'Change only finishes, surfaces, fixtures, lighting and cabinetry. Do not add or remove windows, doors or walls.',
    'The result must look like a real photograph of a finished, clean, well-lit room with natural light and realistic materials.',
    'No people, no pets, no text, no logos, no watermarks, no clutter.',
    notes ? `Homeowner preference, follow it only if it is about finishes, colors or materials: "${notes}".` : '',
  ].filter(Boolean).join(' ');
}

// --- Gemini call ------------------------------------------------------------------
const API = 'https://generativelanguage.googleapis.com/v1beta';

function extractImage(data) {
  // Interactions API: steps[].content[] with type "image"
  for (const step of data?.steps || []) {
    for (const c of step?.content || []) if (c?.type === 'image' && c.data) return { data: c.data, mime: c.mime_type || 'image/png' };
  }
  if (data?.output_image?.data) return { data: data.output_image.data, mime: data.output_image.mime_type || 'image/png' };
  // generateContent API: candidates[].content.parts[].inlineData
  for (const cand of data?.candidates || []) {
    for (const p of cand?.content?.parts || []) {
      const d = p.inlineData || p.inline_data;
      if (d?.data) return { data: d.data, mime: d.mimeType || d.mime_type || 'image/png' };
    }
  }
  return null;
}

export async function callGemini({ prompt, imageB64, mime = 'image/jpeg' }) {
  const key = env('GEMINI_API_KEY');
  const model = env('GEMINI_IMAGE_MODEL', 'gemini-nano-banana-3');
  const base = env('GEMINI_API_BASE', API);
  const headers = { 'content-type': 'application/json', 'x-goog-api-key': key };

  // 1) Current API (Interactions)
  let res = await fetch(`${base}/interactions`, {
    method: 'POST',
    headers: { ...headers, 'Api-Revision': '2026-05-20' },
    body: JSON.stringify({ model, input: [{ type: 'text', text: prompt }, { type: 'image', mime_type: mime, data: imageB64 }] }),
  });
  let body = await res.json().catch(() => ({}));
  let img = res.ok ? extractImage(body) : null;

  // 2) Fallback: classic generateContent API
  if (!img && (res.status === 404 || res.status === 400 || res.ok)) {
    res = await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: imageB64 } }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      }),
    });
    body = await res.json().catch(() => ({}));
    img = res.ok ? extractImage(body) : null;
  }

  if (!img) {
    const msg = body?.error?.message || `status ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return img;
}

// Friendly, non-technical message for visitors
export function friendlyError(e) {
  const s = e?.status;
  if (s === 429) return 'Our design assistant is busy right now. Please try again in a few minutes.';
  if (s === 402 || s === 403 || s === 401) return 'Our design assistant is temporarily unavailable. Please send your photo to Kyle directly, or try again later.';
  if (s === 400 && /safety|block/i.test(e.message || '')) return 'That photo could not be used. Please try a clear photo of the room without people in it.';
  return 'Something went wrong creating your concept. Please try again, or send your photo to Kyle directly.';
}
