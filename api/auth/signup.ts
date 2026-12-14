import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../../server/store';
import { requireMethod } from '../../server/vercelHelpers';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const { username, email, password } = (req.body || {}) as {
      username?: string;
      email?: string;
      password?: string;
    };
    const result = store.signupMember({
      username: username || '',
      email: email || '',
      password: password || '',
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Sign up failed',
    });
  }
}

