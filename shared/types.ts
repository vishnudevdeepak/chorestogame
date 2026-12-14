export type ChoreType = 'dishes' | 'desk' | 'laundry' | 'trash' | 'bathroom';

export interface ChoreMenuItem {
  id: ChoreType;
  name: string;
  description: string;
  targetMinutes: number;
  accent: string;
}

export type VibeVoteType = 'clutch' | 'solid' | 'sus';

export interface AIJudgment {
  deltaScore: number; // 0-70 improvement score
  clutterCleared: number; // 0-25
  surfaceReset: number; // 0-25
  effortDelta: number; // 0-20
  beforeSummary: string;
  afterSummary: string;
  verdictHeadline: string;
  antiCheatStatus: 'verified' | 'flagged';
  antiCheatNote: string;
  judgeMode: 'gemini-vision' | 'local-delta-vision';
  visualChangePercent: number;
}

export interface ChoreComment {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
}

export interface ChorePost {
  id: string;
  userId: string;
  choreId: ChoreType;
  beforeImage: string;
  afterImage: string;
  beforeTimestamp: string;
  afterTimestamp: string;
  durationSeconds: number;
  sessionCode: string;
  caption?: string;
  judgment: AIJudgment;
  votes: Record<string, VibeVoteType>;
  comments: ChoreComment[];
  createdAt: string;
}

export interface SquadMember {
  id: string;
  name: string;
  handle: string;
  email?: string;
  avatarColor: string;
  initials: string;
  streakDays: number;
}

export interface LeaderboardEntry {
  member: SquadMember;
  rank: number;
  weeklyScore: number;
  choreCount: number;
  avgDelta: number;
  vibePoints: number;
  streakBonus: number;
  titles: string[];
  isLastPlace: boolean;
}

export interface SquadState {
  weekLabel: string;
  weekEndsAt: string;
  losersPenalty: string;
  hasGeminiKey: boolean;
  members: SquadMember[];
  posts: ChorePost[];
}

