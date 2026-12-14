import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { VibeVoteType } from '../../../shared/types';
import { store } from '../../../server/store';
import { getParam, requireMethod } from '../../../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const postId = getParam(req.query.id);
    const { voterId, vote } = (req.body || {}) as {
      voterId?: string;
      vote?: VibeVoteType;
    };
    if (!voterId || !vote || !['clutch', 'solid', 'sus'].includes(vote)) {
      res.status(400).json({ error: 'Invalid voterId or vote' });
      return;
    }
    const nextState = store.castVote(postId, voterId, vote);
    res.status(200).json(nextState);
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Post not found',
    });
  }
}

