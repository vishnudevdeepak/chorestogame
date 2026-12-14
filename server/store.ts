import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  ChoreComment,
  ChorePost,
  SquadMember,
  SquadState,
  VibeVoteType,
} from '../shared/types';
import { getDemoSceneSvg } from '../shared/demoScenes';

const DATA_DIR =
  process.env.CHOREBOARD_DATA_DIR ||
  (process.env.VERCEL
    ? path.join(os.tmpdir(), 'choreboard-data')
    : path.resolve(process.cwd(), 'data'));
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const AUTH_PATH = path.join(DATA_DIR, 'auth.json');
const DEMO_EMAIL_DOMAIN = process.env.DEMO_EMAIL_DOMAIN || 'choreboard.app';

const AVATAR_PALETTE = ['#F97316', '#3B82F6', '#8B5CF6', '#10B981', '#0EA5E9', '#EC4899'];

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): string {
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function getEndOfWeekIso(): string {
  const now = new Date();
  const day = now.getDay(); // 0 Sun .. 6 Sat
  const daysUntilSunday = day === 0 ? 7 : 7 - day;
  const end = new Date(now);
  end.setDate(now.getDate() + daysUntilSunday);
  end.setHours(23, 59, 59, 999);
  return end.toISOString();
}

function minutesAgoIso(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

export function createSeedState(): SquadState {
  const members: SquadMember[] = [
    {
      id: 'alex',
      name: 'Alex',
      handle: '@alex_solo',
      avatarColor: '#FF5A1F',
      initials: 'AX',
      streakDays: 3,
    },
    {
      id: 'maya',
      name: 'Maya',
      handle: '@maya_resets',
      avatarColor: '#3B82F6',
      initials: 'MY',
      streakDays: 5,
    },
    {
      id: 'jordan',
      name: 'Jordan',
      handle: '@jordan_loft',
      avatarColor: '#A855F7',
      initials: 'JD',
      streakDays: 2,
    },
    {
      id: 'sam',
      name: 'Sam',
      handle: '@sam_late',
      avatarColor: '#10B981',
      initials: 'SM',
      streakDays: 1,
    },
  ];

  const posts: ChorePost[] = [
    {
      id: 'post-seed-1',
      userId: 'maya',
      choreId: 'dishes',
      beforeImage: getDemoSceneSvg('dishes', 'before'),
      afterImage: getDemoSceneSvg('dishes', 'after'),
      beforeTimestamp: minutesAgoIso(115),
      afterTimestamp: minutesAgoIso(101),
      durationSeconds: 840,
      sessionCode: 'CB-91A4',
      caption: '3 days of pasta pans finally defeated.',
      judgment: {
        deltaScore: 64,
        clutterCleared: 23,
        surfaceReset: 23,
        effortDelta: 18,
        beforeSummary: 'Stacked dishes, frying pan, and mugs crowding the basin.',
        afterSummary: 'Empty sink basin, cleared counter edges, tidy drying zone.',
        verdictHeadline: 'Sink mountain demolished. Zero plates left standing.',
        antiCheatStatus: 'verified',
        antiCheatNote: 'Same-session live capture verified (68% frame delta in 840s).',
        judgeMode: 'local-delta-vision',
        visualChangePercent: 68,
      },
      votes: {
        alex: 'clutch',
        jordan: 'clutch',
        sam: 'solid',
      },
      comments: [
        {
          id: 'c-seed-1',
          userId: 'jordan',
          text: 'The frying pan alone deserved +10.',
          createdAt: minutesAgoIso(92),
        },
      ],
      createdAt: minutesAgoIso(100),
    },
    {
      id: 'post-seed-2',
      userId: 'alex',
      choreId: 'desk',
      beforeImage: getDemoSceneSvg('desk', 'before'),
      afterImage: getDemoSceneSvg('desk', 'after'),
      beforeTimestamp: minutesAgoIso(240),
      afterTimestamp: minutesAgoIso(231),
      durationSeconds: 540,
      sessionCode: 'CB-40F2',
      caption: 'Evicted 4 coffee mugs before standup.',
      judgment: {
        deltaScore: 58,
        clutterCleared: 21,
        surfaceReset: 21,
        effortDelta: 16,
        beforeSummary: 'Crowded desk surface with mugs, sticky notes, and cable sprawl.',
        afterSummary: 'Clear desk mat, aligned peripherals, zero stray clutter.',
        verdictHeadline: 'Chaos evicted. Deep-work cockpit officially restored.',
        antiCheatStatus: 'verified',
        antiCheatNote: 'Same-session live capture verified (54% frame delta in 540s).',
        judgeMode: 'local-delta-vision',
        visualChangePercent: 54,
      },
      votes: {
        maya: 'clutch',
        sam: 'solid',
      },
      comments: [
        {
          id: 'c-seed-2',
          userId: 'maya',
          text: 'Cable management arc looking crisp.',
          createdAt: minutesAgoIso(215),
        },
      ],
      createdAt: minutesAgoIso(230),
    },
    {
      id: 'post-seed-3',
      userId: 'jordan',
      choreId: 'laundry',
      beforeImage: getDemoSceneSvg('laundry', 'before'),
      afterImage: getDemoSceneSvg('laundry', 'after'),
      beforeTimestamp: minutesAgoIso(410),
      afterTimestamp: minutesAgoIso(392),
      durationSeconds: 1080,
      sessionCode: 'CB-77C9',
      caption: 'Chair-drobe is extinct (for 48 hours max).',
      judgment: {
        deltaScore: 55,
        clutterCleared: 20,
        surfaceReset: 19,
        effortDelta: 16,
        beforeSummary: 'Piled garments spilling across furniture and stray floor items.',
        afterSummary: 'Cleared bed surface with neatly folded color stacks.',
        verdictHeadline: 'The chair-drobe has finally been defeated.',
        antiCheatStatus: 'verified',
        antiCheatNote: 'Same-session live capture verified (59% frame delta in 1080s).',
        judgeMode: 'local-delta-vision',
        visualChangePercent: 59,
      },
      votes: {
        maya: 'solid',
        alex: 'clutch',
      },
      comments: [],
      createdAt: minutesAgoIso(390),
    },
    {
      id: 'post-seed-4',
      userId: 'sam',
      choreId: 'trash',
      beforeImage: getDemoSceneSvg('trash', 'before'),
      afterImage: getDemoSceneSvg('trash', 'after'),
      beforeTimestamp: minutesAgoIso(610),
      afterTimestamp: minutesAgoIso(606),
      durationSeconds: 240,
      sessionCode: 'CB-18B3',
      caption: 'Bagged the leaning tower of takeout.',
      judgment: {
        deltaScore: 46,
        clutterCleared: 17,
        surfaceReset: 16,
        effortDelta: 13,
        beforeSummary: 'Overflowing bin top with surrounding stray packaging.',
        afterSummary: 'Empty, relined bin with a clear floor perimeter.',
        verdictHeadline: 'Overflow crisis averted. Fresh liner crispness.',
        antiCheatStatus: 'verified',
        antiCheatNote: 'Same-session live capture verified (44% frame delta in 240s).',
        judgeMode: 'local-delta-vision',
        visualChangePercent: 44,
      },
      votes: {
        jordan: 'solid',
      },
      comments: [
        {
          id: 'c-seed-3',
          userId: 'alex',
          text: 'Careful Sam, you are still in boba-buying range.',
          createdAt: minutesAgoIso(590),
        },
      ],
      createdAt: minutesAgoIso(605),
    },
  ];

  return {
    weekLabel: 'Week 50 • Squad Sprint',
    weekEndsAt: getEndOfWeekIso(),
    losersPenalty:
      process.env.DEFAULT_LOSERS_PENALTY ||
      'Last place buys Friday boba for the squad',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    members,
    posts,
  };
}

class ChoreStore {
  private state: SquadState;
  private runtimeGeminiKey: string | undefined;
  private credentials: Record<string, string>;

  constructor() {
    this.state = this.load();
    this.credentials = this.loadAuth();
  }

  private loadAuth(): Record<string, string> {
    try {
      if (fs.existsSync(AUTH_PATH)) {
        return JSON.parse(fs.readFileSync(AUTH_PATH, 'utf-8')) as Record<string, string>;
      }
    } catch {
      // Ignore corrupt auth cache
    }
    return {};
  }

  private persistAuth(): void {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(AUTH_PATH, JSON.stringify(this.credentials, null, 2), 'utf-8');
  }

  private load(): SquadState {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        const parsed = JSON.parse(raw) as SquadState;
        return {
          ...parsed,
          hasGeminiKey: Boolean(this.runtimeGeminiKey || process.env.GEMINI_API_KEY),
        };
      }
    } catch {
      // Fall back to fresh seed on parse failure
    }
    const seed = createSeedState();
    this.persist(seed);
    return seed;
  }

  private persist(nextState: SquadState): void {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const toWrite: SquadState = {
      ...nextState,
      hasGeminiKey: Boolean(this.runtimeGeminiKey || process.env.GEMINI_API_KEY),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(toWrite, null, 2), 'utf-8');
  }

  getState(): SquadState {
    return {
      ...this.state,
      hasGeminiKey: Boolean(this.runtimeGeminiKey || process.env.GEMINI_API_KEY),
    };
  }

  getGeminiKey(): string | undefined {
    return this.runtimeGeminiKey || process.env.GEMINI_API_KEY;
  }

  setGeminiKey(key: string): SquadState {
    this.runtimeGeminiKey = key.trim() || undefined;
    this.state.hasGeminiKey = Boolean(this.getGeminiKey());
    return this.getState();
  }

  setLosersPenalty(penalty: string): SquadState {
    const clean = penalty.trim();
    if (clean) {
      this.state.losersPenalty = clean;
      this.persist(this.state);
    }
    return this.getState();
  }

  addPost(post: ChorePost): SquadState {
    this.state.posts.unshift(post);
    const member = this.state.members.find((m) => m.id === post.userId);
    if (member && post.judgment.antiCheatStatus === 'verified') {
      member.streakDays += 1;
    }
    this.persist(this.state);
    return this.getState();
  }

  castVote(postId: string, voterId: string, vote: VibeVoteType): SquadState {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) throw new Error('Post not found');
    post.votes[voterId] = vote;
    this.persist(this.state);
    return this.getState();
  }

  addComment(postId: string, userId: string, text: string): SquadState {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) throw new Error('Post not found');
    const clean = text.trim();
    if (!clean) return this.getState();
    const comment: ChoreComment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      text: clean,
      createdAt: new Date().toISOString(),
    };
    post.comments.push(comment);
    this.persist(this.state);
    return this.getState();
  }

  simulateFriendVotes(postId: string): SquadState {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) throw new Error('Post not found');
    const otherMembers = this.state.members.filter((m) => m.id !== post.userId);
    const isStrong = post.judgment.deltaScore >= 50;
    const isFlagged = post.judgment.antiCheatStatus === 'flagged';

    const hypeComments = isFlagged
      ? ['Wait… did anything actually move?', 'Looks like the same photo twice']
      : isStrong
        ? [
            'Huge delta! Respect the grind',
            'Night and day difference, climbing fast!',
            'Cleanest turnaround this week',
          ]
        : ['Solid progress, keeps the streak alive!', 'Nice reset!'];

    otherMembers.forEach((m, idx) => {
      if (isFlagged) {
        post.votes[m.id] = 'sus';
      } else if (isStrong) {
        post.votes[m.id] = idx % 2 === 0 ? 'clutch' : 'solid';
      } else {
        post.votes[m.id] = 'solid';
      }
    });

    if (otherMembers.length > 0 && post.comments.length === 0) {
      const commenter = otherMembers[0];
      post.comments.push({
        id: `c-${Date.now()}-sim`,
        userId: commenter.id,
        text: hypeComments[post.judgment.deltaScore % hypeComments.length],
        createdAt: new Date().toISOString(),
      });
    }

    this.persist(this.state);
    return this.getState();
  }

  signupMember(input: {
    username: string;
    email: string;
    password: string;
  }): { member: SquadMember; state: SquadState } {
    const cleanName = input.username.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    if (!cleanName || cleanName.length < 2) {
      throw new Error('Username must be at least 2 characters');
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address');
    }
    if (!input.password || input.password.length < 4) {
      throw new Error('Password must be at least 4 characters');
    }

    const existing = this.state.members.find(
      (m) =>
        m.email?.toLowerCase() === cleanEmail ||
        m.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      throw new Error('An account with that username or email already exists');
    }

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'user';
    const id = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const words = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    const member: SquadMember = {
      id,
      name: cleanName,
      handle: `@${slug}`,
      email: cleanEmail,
      avatarColor: AVATAR_PALETTE[this.state.members.length % AVATAR_PALETTE.length],
      initials,
      streakDays: 0,
    };

    this.state.members.push(member);
    this.credentials[id] = hashPassword(input.password);
    this.persistAuth();
    this.persist(this.state);
    return { member, state: this.getState() };
  }

  loginMember(input: {
    email: string;
    password: string;
  }): { member: SquadMember; state: SquadState } {
    const identifier = input.email.trim().toLowerCase();
    if (!identifier) {
      throw new Error('Please enter your email or username');
    }
    if (!input.password) {
      throw new Error('Please enter your password');
    }

    const member = this.state.members.find(
      (m) =>
        m.email?.toLowerCase() === identifier ||
        m.name.toLowerCase() === identifier ||
        m.handle.toLowerCase() === identifier ||
        m.handle.toLowerCase() === `@${identifier}` ||
        `${m.id}@${DEMO_EMAIL_DOMAIN}` === identifier
    );

    if (!member) {
      throw new Error('Account not found — try signing up first');
    }

    const storedHash = this.credentials[member.id];
    if (storedHash && !verifyPassword(input.password, storedHash)) {
      throw new Error('Incorrect password');
    }

    return { member, state: this.getState() };
  }

  resetDemo(): SquadState {
    this.state = createSeedState();
    this.credentials = {};
    this.persistAuth();
    this.persist(this.state);
    return this.getState();
  }
}

export const store = new ChoreStore();

