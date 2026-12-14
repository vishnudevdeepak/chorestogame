import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../server/store';
import { requireMethod } from '../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'GET')) return;
  res.status(200).json({ ok: true, hasGeminiKey: store.getState().hasGeminiKey });
}

