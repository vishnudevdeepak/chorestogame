import { describe, expect, it } from 'vitest';
import {
  computeLeaderboard,
  computePostScore,
  computeVibeBonus,
} from '../shared/constants';
import { runLocalDeltaJudge } from '../server/aiJudge';
import { createSeedState } from '../server/store';
import type { ChorePost } from '../shared/types';

describe('ChoreBoard scoring & anti-cheat logic', () => {
  it('caps vibe bonus between -15 and +30 and total score within 0..100', () => {
    expect(
      computeVibeBonus({
        a: 'clutch',
        b: 'clutch',
        c: 'clutch',
        d: 'clutch',
      })
    ).toBe(30);

    expect(
      computeVibeBonus({
        a: 'sus',
        b: 'sus',
        c: 'sus',
        d: 'sus',
      })
    ).toBe(-15);

    const mockPost: ChorePost = {
      id: 'p1',
      userId: 'alex',
      choreId: 'dishes',
      beforeImage: 'a',
      afterImage: 'b',
      beforeTimestamp: new Date().toISOString(),
      afterTimestamp: new Date().toISOString(),
      durationSeconds: 120,
      sessionCode: 'CB-1234',
      judgment: {
        deltaScore: 65,
        clutterCleared: 22,
        surfaceReset: 23,
        effortDelta: 20,
        beforeSummary: 'Messy',
        afterSummary: 'Clean',
        verdictHeadline: 'Great',
        antiCheatStatus: 'verified',
        antiCheatNote: 'OK',
        judgeMode: 'local-delta-vision',
        visualChangePercent: 55,
      },
      votes: { maya: 'clutch', jordan: 'clutch' },
      comments: [],
      createdAt: new Date().toISOString(),
    };

    expect(computePostScore(mockPost)).toBe(85);
  });

  it('flags identical before/after frames as suspected fake', () => {
    const verdict = runLocalDeltaJudge({
      choreId: 'desk',
      beforeImage: 'data:image/jpeg;base64,SAMEFRAME',
      afterImage: 'data:image/jpeg;base64,SAMEFRAME',
      durationSeconds: 15,
      visualChangePercent: 0,
      clutterReduction: 0,
    });

    expect(verdict.antiCheatStatus).toBe('flagged');
    expect(verdict.deltaScore).toBeLessThanOrEqual(10);
  });

  it('rewards strong visual transformation fairly regardless of starting mess', () => {
    const verdict = runLocalDeltaJudge({
      choreId: 'dishes',
      beforeImage: 'data:image/jpeg;base64,MESSY',
      afterImage: 'data:image/jpeg;base64,CLEAN',
      durationSeconds: 300,
      visualChangePercent: 60,
      clutterReduction: 42,
    });

    expect(verdict.antiCheatStatus).toBe('verified');
    expect(verdict.deltaScore).toBeGreaterThanOrEqual(52);
    expect(verdict.deltaScore).toBeLessThanOrEqual(70);
  });

  it('computes weekly leaderboard ranks, titles, and marks last place', () => {
    const seed = createSeedState();
    const board = computeLeaderboard(seed.members, seed.posts);

    expect(board).toHaveLength(4);
    expect(board[0].rank).toBe(1);
    expect(board[0].isLastPlace).toBe(false);
    expect(board[3].rank).toBe(4);
    expect(board[3].isLastPlace).toBe(true);
    expect(board[0].weeklyScore).toBeGreaterThanOrEqual(board[1].weeklyScore);
  });
});

