import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../../server/store';
import { requireMethod } from '../../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const { email, password } = (req.body || {}) as {
      email?: string;
      password?: string;
    };
    const result = store.loginMember({
      email: email || '',
      password: password || '',
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Login failed',
    });
  }
}

