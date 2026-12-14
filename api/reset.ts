import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../server/store';
import { requireMethod } from '../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  const nextState = store.resetDemo();
  res.status(200).json(nextState);
}
