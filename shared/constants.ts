import type {
  ChoreMenuItem,
  ChorePost,
  ChoreType,
  LeaderboardEntry,
  SquadMember,
  VibeVoteType,
} from './types';

export const CHORE_MENU: ChoreMenuItem[] = [
  {
    id: 'dishes',
    name: 'Dishes',
    description: 'Clear the sink mountain, scrub pans, wipe the drying rack.',
    targetMinutes: 12,
    accent: '#FF5A1F',
  },
  {
    id: 'desk',
    name: 'Desk Reset',
    description: 'Evict mugs, tame cables, clear workspace to zero clutter.',
    targetMinutes: 8,
    accent: '#3B82F6',
  },
  {
    id: 'laundry',
    name: 'Laundry',
    description: 'Conquer chair-drobe, fold & put away the clean pile.',
    targetMinutes: 15,
    accent: '#A855F7',
  },
  {
    id: 'trash',
    name: 'Trash',
    description: 'Bag overflowing bins, replace liners, haul to curb.',
    targetMinutes: 5,
    accent: '#10B981',
  },
  {
    id: 'bathroom',
    name: 'Bathroom',
    description: 'Scrub sink & mirror, hang towels, reset vanity.',
    targetMinutes: 10,
    accent: '#06B6D4',
  },
];

export const CHORE_BY_ID: Record<ChoreType, ChoreMenuItem> = CHORE_MENU.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ChoreType, ChoreMenuItem>
);

export const VIBE_VOTES: Record<
  VibeVoteType,
  { label: string; points: number; hint: string }
> = {
  clutch: {
    label: 'Clutch Reset',
    points: 10,
    hint: 'Massive turnaround (+10 vibe)',
  },
  solid: {
    label: 'Solid Work',
    points: 6,
    hint: 'Respectable clean (+6 vibe)',
  },
  sus: {
    label: 'Mid / Sus',
    points: -5,
    hint: 'Barely moved a mug (-5 vibe)',
  },
};

export function computeVibeBonus(votes: Record<string, VibeVoteType>): number {
  const raw = Object.values(votes).reduce(
    (sum, v) => sum + (VIBE_VOTES[v]?.points ?? 0),
    0
  );
  return Math.max(-15, Math.min(30, raw));
}

export function computePostScore(post: ChorePost): number {
  const vibe = computeVibeBonus(post.votes);
  return Math.max(0, Math.min(100, post.judgment.deltaScore + vibe));
}

export function computeLeaderboard(
  members: SquadMember[],
  posts: ChorePost[]
): LeaderboardEntry[] {
  const statsByMember = new Map<
    string,
    {
      posts: ChorePost[];
      choreScores: number;
      vibePoints: number;
      deltaSum: number;
      choreCounts: Record<ChoreType, number>;
      clutchReceived: number;
    }
  >();

  for (const m of members) {
    statsByMember.set(m.id, {
      posts: [],
      choreScores: 0,
      vibePoints: 0,
      deltaSum: 0,
      choreCounts: {
        dishes: 0,
        desk: 0,
        laundry: 0,
        trash: 0,
        bathroom: 0,
      },
      clutchReceived: 0,
    });
  }

  for (const post of posts) {
    const stat = statsByMember.get(post.userId);
    if (!stat) continue;
    stat.posts.push(post);
    stat.choreScores += computePostScore(post);
    stat.vibePoints += computeVibeBonus(post.votes);
    stat.deltaSum += post.judgment.deltaScore;
    stat.choreCounts[post.choreId] += 1;
    stat.clutchReceived += Object.values(post.votes).filter(
      (v) => v === 'clutch'
    ).length;
  }

  // Determine specialized dynamic titles
  const topDishesId = findTopByChore(statsByMember, 'dishes');
  const topDeskId = findTopByChore(statsByMember, 'desk');
  const topDeltaPost = [...posts].sort(
    (a, b) => b.judgment.deltaScore - a.judgment.deltaScore
  )[0];

  const entries: LeaderboardEntry[] = members.map((member) => {
    const stat = statsByMember.get(member.id)!;
    const streakBonus = member.streakDays * 5;
    const weeklyScore = stat.choreScores + streakBonus;
    const choreCount = stat.posts.length;
    const avgDelta = choreCount > 0 ? Math.round(stat.deltaSum / choreCount) : 0;

    const titles: string[] = [];
    if (member.streakDays >= 4) titles.push('Streak Machine');
    if (topDishesId === member.id) titles.push('Dishwasher Demon');
    if (topDeskId === member.id) titles.push('Desk Architect');
    if (topDeltaPost && topDeltaPost.userId === member.id && topDeltaPost.judgment.deltaScore >= 55) {
      titles.push('Biggest Turnaround');
    }
    if (stat.clutchReceived >= 3) titles.push('Crowd Favorite');
    if (titles.length === 0 && choreCount > 0) titles.push('Steady Climber');
    if (titles.length === 0 && choreCount === 0) titles.push('On the Bench');

    return {
      member,
      rank: 0,
      weeklyScore,
      choreCount,
      avgDelta,
      vibePoints: stat.vibePoints,
      streakBonus,
      titles: titles.slice(0, 2),
      isLastPlace: false,
    };
  });

  entries.sort((a, b) => {
    if (b.weeklyScore !== a.weeklyScore) return b.weeklyScore - a.weeklyScore;
    if (b.avgDelta !== a.avgDelta) return b.avgDelta - a.avgDelta;
    return b.member.streakDays - a.member.streakDays;
  });

  entries.forEach((entry, index) => {
    entry.rank = index + 1;
    entry.isLastPlace = index === entries.length - 1;
  });

  return entries;
}

function findTopByChore(
  statsByMember: Map<string, { choreCounts: Record<ChoreType, number> }>,
  choreId: ChoreType
): string | null {
  let bestId: string | null = null;
  let bestCount = 0;
  for (const [id, stat] of statsByMember.entries()) {
    const count = stat.choreCounts[choreId];
    if (count > bestCount) {
      bestCount = count;
      bestId = id;
    }
  }
  return bestCount > 0 ? bestId : null;
}

