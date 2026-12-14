import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { store } from './store';
import { judgeChoreDelta } from './aiJudge';
import type { ChorePost, ChoreType, SquadState, VibeVoteType } from '../shared/types';
import { CHORE_BY_ID } from '../shared/constants';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '12mb' }));

// Real-time SSE clients
const sseClients = new Set<express.Response>();

function broadcastState(state: SquadState): void {
  const payload = `data: ${JSON.stringify(state)}\n\n`;
  for (const res of sseClients) {
    res.write(payload);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasGeminiKey: store.getState().hasGeminiKey });
});

app.get('/api/state', (_req, res) => {
  res.json(store.getState());
});

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  res.write(`data: ${JSON.stringify(store.getState())}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': ping\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

app.post('/api/judge', async (req, res) => {
  try {
    const {
      choreId,
      beforeImage,
      afterImage,
      durationSeconds,
      visualChangePercent,
      clutterReduction,
    } = req.body as {
      choreId: ChoreType;
      beforeImage: string;
      afterImage: string;
      durationSeconds: number;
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

    res.json({ judgment });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to judge chore',
    });
  }
});

app.post('/api/posts', (req, res) => {
  try {
    const body = req.body as Omit<ChorePost, 'id' | 'votes' | 'comments' | 'createdAt'>;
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
    broadcastState(nextState);
    res.status(201).json({ post, state: nextState });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to create post',
    });
  }
});

app.post('/api/posts/:id/vote', (req, res) => {
  try {
    const { voterId, vote } = req.body as { voterId: string; vote: VibeVoteType };
    if (!voterId || !['clutch', 'solid', 'sus'].includes(vote)) {
      res.status(400).json({ error: 'Invalid voterId or vote' });
      return;
    }
    const nextState = store.castVote(req.params.id, voterId, vote);
    broadcastState(nextState);
    res.json(nextState);
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Post not found',
    });
  }
});

app.post('/api/posts/:id/comment', (req, res) => {
  try {
    const { userId, text } = req.body as { userId: string; text: string };
    if (!userId || !text?.trim()) {
      res.status(400).json({ error: 'userId and text are required' });
      return;
    }
    const nextState = store.addComment(req.params.id, userId, text);
    broadcastState(nextState);
    res.json(nextState);
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Post not found',
    });
  }
});

app.post('/api/posts/:id/simulate-votes', (req, res) => {
  try {
    const nextState = store.simulateFriendVotes(req.params.id);
    broadcastState(nextState);
    res.json(nextState);
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Post not found',
    });
  }
});

app.post('/api/settings', (req, res) => {
  const { losersPenalty, geminiApiKey } = req.body as {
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
  broadcastState(nextState);
  res.json(nextState);
});

app.post('/api/auth/signup', (req, res) => {
  try {
    const { username, email, password } = req.body as {
      username?: string;
      email?: string;
      password?: string;
    };
    const result = store.signupMember({
      username: username || '',
      email: email || '',
      password: password || '',
    });
    broadcastState(result.state);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Sign up failed',
    });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };
    const result = store.loginMember({
      email: email || '',
      password: password || '',
    });
    res.json(result);
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Login failed',
    });
  }
});

app.post('/api/reset', (_req, res) => {
  const nextState = store.resetDemo();
  broadcastState(nextState);
  res.json(nextState);
});

// Serve static build in production, or redirect `/` to Vite dev server in dev mode
const distDir = path.resolve(process.cwd(), 'dist');
const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
if (isProd && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    const clientUrl =
      process.env.CLIENT_URL || `http://${req.hostname || 'localhost'}:5173`;
    res.redirect(clientUrl);
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ChoreBoard API listening on http://localhost:${PORT}`);
});

