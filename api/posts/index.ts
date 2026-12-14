import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ChorePost } from '../../shared/types';
import { store } from '../../server/store';
import { requireMethod } from '../../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const body = (req.body || {}) as Partial<
      Omit<ChorePost, 'id' | 'votes' | 'comments' | 'createdAt'>
    >;
    if (!body.userId || !body.choreId || !body.beforeImage || !body.afterImage || !body.judgment) {
      res.status(400).json({ error: 'Missing required post fields' });
      return;
    }

    const post: ChorePost = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: body.userId,
      choreId: body.choreId,
      beforeImage: body.beforeImage,
      afterImage: body.afterImage,
      beforeTimestamp: body.beforeTimestamp || new Date().toISOString(),
      afterTimestamp: body.afterTimestamp || new Date().toISOString(),
      durationSeconds: Number(body.durationSeconds || 0),
      sessionCode: body.sessionCode || 'CB-LIVE',
      caption: body.caption?.trim() || undefined,
      judgment: body.judgment,
      votes: {},
      comments: [],
      createdAt: new Date().toISOString(),
    };

    const nextState = store.addPost(post);
    res.status(201).json({ post, state: nextState });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to create post',
    });
  }
}

