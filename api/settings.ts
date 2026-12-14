import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../server/store';
import { requireMethod } from '../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  const { losersPenalty, geminiApiKey } = (req.body || {}) as {
    losersPenalty?: string;
    geminiApiKey?: string;
  };
  let nextState = store.getState();
  if (typeof losersPenalty === 'string') {
    nextState = store.setLosersPenalty(losersPenalty);
  }
  if (typeof geminiApiKey === 'string') {
    nextState = store.setGeminiKey(geminiApiKey);
  }
  res.status(200).json(nextState);
}

