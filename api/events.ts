import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from '../server/store';
import { requireMethod } from '../server/vercelHelpers';

// NOTE: Vercel Serverless Functions cannot maintain shared long-lived SSE sockets
// across concurrent invocations. Sends current state snapshot and closes cleanly.
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'GET')) return;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.status(200).send(`data: ${JSON.stringify(store.getState())}\n\n`);
}

