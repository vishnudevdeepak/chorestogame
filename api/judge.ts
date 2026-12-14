import type { VercelRequest, VercelResponse } from '@vercel/node';
import { CHORE_BY_ID } from '../shared/constants';
import type { ChoreType } from '../shared/types';
import { judgeChoreDelta } from '../server/aiJudge';
import { store } from '../server/store';
import { requireMethod } from '../server/vercelHelpers';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const {
      choreId,
      beforeImage,
      afterImage,
      durationSeconds,
      visualChangePercent,
      clutterReduction,
    } = (req.body || {}) as {
      choreId?: ChoreType;
      beforeImage?: string;
      afterImage?: string;
      durationSeconds?: number;
      visualChangePercent?: number;
      clutterReduction?: number;
    };

    if (!choreId || !CHORE_BY_ID[choreId]) {
      res.status(400).json({ error: 'Invalid choreId' });
      return;
    }
    if (!beforeImage || !afterImage) {
      res.status(400).json({ error: 'Both beforeImage and afterImage are required' });
      return;
    }

    const judgment = await judgeChoreDelta({
      choreId,
      beforeImage,
      afterImage,
      durationSeconds: Number(durationSeconds || 0),
      visualChangePercent,
      clutterReduction,
      geminiApiKey: store.getGeminiKey(),
    });

    res.status(200).json({ judgment });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to judge chore',
    });
  }
}

