import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../../../server/store';
import { getParam, requireMethod } from '../../../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const postId = getParam(req.query.id);
    const { userId, text } = (req.body || {}) as {
      userId?: string;
      text?: string;
    };
    if (!userId || !text?.trim()) {
      res.status(400).json({ error: 'userId and text are required' });
      return;
    }
    const nextState = store.addComment(postId, userId, text);
    res.status(200).json(nextState);
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Post not found',
    });
  }
}

