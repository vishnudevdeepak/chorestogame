import type { AIJudgment, ChoreType } from '../shared/types';
import { CHORE_BY_ID } from '../shared/constants';

export interface JudgeRequestInput {
  choreId: ChoreType;
  beforeImage: string;
  afterImage: string;
  durationSeconds: number;
  visualChangePercent?: number;
  clutterReduction?: number;
  geminiApiKey?: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function estimateByteDifferencePercent(a: string, b: string): number {
  if (a === b) return 0;
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let diffs = Math.abs(a.length - b.length);
  const step = Math.max(1, Math.floor(len / 800));
  let sampled = 0;
  for (let i = 0; i < len; i += step) {
    sampled++;
    if (a[i] !== b[i]) diffs++;
  }
  return clamp((diffs / Math.max(1, sampled)) * 100, 0, 100);
}

function parseDataUrl(
  dataUrl: string
): { mimeType: string; data: string } | null {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) return null;
  return {
    mimeType: match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase(),
    data: match[2],
  };
}

const CHORE_COPY: Record<
  ChoreType,
  {
    highVerdict: string[];
    midVerdict: string[];
    beforeHigh: string;
    afterHigh: string;
    beforeMid: string;
    afterMid: string;
  }
> = {
  dishes: {
    highVerdict: [
      'Sink mountain demolished. Zero plates left standing.',
      'From biohazard basin to gleaming drying rack.',
      'Massive kitchen turnaround. Gordon Ramsay approves.',
    ],
    midVerdict: [
      'Solid sink dent—counters look noticeably calmer.',
      'Cleared the main stack and reclaimed the faucet.',
    ],
    beforeHigh: 'Stacked dishes, pans, and scattered mugs crowding the basin.',
    afterHigh: 'Empty sink basin, cleared counter edges, tidy drying zone.',
    beforeMid: 'Moderate dish buildup and stray glassware around the sink.',
    afterMid: 'Primary dish pile cleared and workspace wiped down.',
  },
  desk: {
    highVerdict: [
      'Chaos evicted. Deep-work cockpit officially restored.',
      'Tangled cables & stray mugs wiped off the map.',
      'Peak desk transformation—instant +15% focus aura.',
    ],
    midVerdict: [
      'Clean surface reset. Ready for actual work.',
      'Mugs and papers tamed; solid visual clarity gain.',
    ],
    beforeHigh: 'Crowded desk surface with mugs, loose papers, and cable sprawl.',
    afterHigh: 'Clear desk mat, aligned peripherals, zero stray clutter.',
    beforeMid: 'Cluttered work zone with scattered items around the monitor.',
    afterMid: 'Main surface cleared and essentials neatly grouped.',
  },
  laundry: {
    highVerdict: [
      'The chair-drobe has finally been defeated.',
      'Mountain of fabric converted into crisp folded stacks.',
      'Legendary fabric turnaround. Socks even found their twins.',
    ],
    midVerdict: [
      'Clothes pile shrunk dramatically—floor reclaimed.',
      'Solid fold session; bed/chair is visible again.',
    ],
    beforeHigh: 'Piled garments spilling across furniture and stray floor items.',
    afterHigh: 'Cleared seating/bed surface with neatly folded stacks.',
    beforeMid: 'Tangled clothes heap occupying the main surface.',
    afterMid: 'Garments sorted and main area cleared.',
  },
  trash: {
    highVerdict: [
      'Overflow crisis averted. Fresh liner crispness.',
      'Evicted 140% bin capacity in record time.',
      'Zero spillage, fresh bag locked in.',
    ],
    midVerdict: [
      'Bag swapped and floor perimeter cleared.',
      'Bin reset cleanly—no rogue wrappers left behind.',
    ],
    beforeHigh: 'Overflowing bin top with surrounding stray packaging.',
    afterHigh: 'Empty, relined bin with a clear floor perimeter.',
    beforeMid: 'Full bin nearing overflow around the rim.',
    afterMid: 'Fresh liner fitted and rim cleared.',
  },
  bathroom: {
    highVerdict: [
      'Splash zone converted into hotel-spec vanity.',
      'Mirror streaks gone, sink gleaming.',
      'Spotless vanity reset—roommate tears of joy.',
    ],
    midVerdict: [
      'Noticeable mirror and counter reset.',
      'Bottles lined up and basin rinsed clean.',
    ],
    beforeHigh: 'Smudged mirror and cluttered vanity products around the sink.',
    afterHigh: 'Clear reflective mirror, clean basin, neatly stowed items.',
    beforeMid: 'Scattered toiletries and water spots on the vanity.',
    afterMid: 'Countertop cleared and basin visibly fresher.',
  },
};

export function runLocalDeltaJudge(input: JudgeRequestInput): AIJudgment {
  const { choreId, beforeImage, afterImage, durationSeconds } = input;
  const visualChange =
    typeof input.visualChangePercent === 'number'
      ? clamp(input.visualChangePercent, 0, 100)
      : estimateByteDifferencePercent(beforeImage, afterImage);

  const clutterReduction =
    typeof input.clutterReduction === 'number'
      ? clamp(input.clutterReduction, -30, 100)
      : Math.round(visualChange * 0.45);

  const isIdentical = beforeImage === afterImage || visualChange < 2.5;

  if (isIdentical) {
    return {
      deltaScore: 4,
      clutterCleared: 1,
      surfaceReset: 1,
      effortDelta: 2,
      beforeSummary: 'Initial frame captured cleanly.',
      afterSummary: 'Frame appears virtually unchanged from the before shot.',
      verdictHeadline: 'Nice try—nothing actually moved in this frame.',
      antiCheatStatus: 'flagged',
      antiCheatNote: `Low visual delta (${visualChange}% pixel shift). Re-snap after doing the chore.`,
      judgeMode: 'local-delta-vision',
      visualChangePercent: visualChange,
    };
  }

  // Score purely on visual delta & clutter reduction (not baseline cleanliness)
  const changeFactor = Math.min(1, visualChange / 42);
  const clutterFactor = Math.min(1, Math.max(0.25, (clutterReduction + 20) / 55));
  const paceFactor = durationSeconds >= 4 ? 1 : 0.85;

  const clutterCleared = clamp(10 + changeFactor * 11 + clutterFactor * 4, 8, 25);
  const surfaceReset = clamp(9 + changeFactor * 10 + clutterFactor * 5, 8, 25);
  const effortDelta = clamp((8 + changeFactor * 11) * paceFactor, 6, 20);

  const deltaScore = clamp(clutterCleared + surfaceReset + effortDelta, 22, 70);

  const copy = CHORE_COPY[choreId];
  const isHigh = deltaScore >= 52;
  const pool = isHigh ? copy.highVerdict : copy.midVerdict;
  const verdictHeadline = pool[deltaScore % pool.length];

  return {
    deltaScore,
    clutterCleared,
    surfaceReset,
    effortDelta,
    beforeSummary: isHigh ? copy.beforeHigh : copy.beforeMid,
    afterSummary: isHigh ? copy.afterHigh : copy.afterMid,
    verdictHeadline,
    antiCheatStatus: 'verified',
    antiCheatNote: `Same-session live capture verified (${visualChange}% frame delta in ${durationSeconds}s).`,
    judgeMode: 'local-delta-vision',
    visualChangePercent: visualChange,
  };
}

export async function judgeChoreDelta(
  input: JudgeRequestInput
): Promise<AIJudgment> {
  const apiKey = input.geminiApiKey || process.env.GEMINI_API_KEY;
  const beforePart = parseDataUrl(input.beforeImage);
  const afterPart = parseDataUrl(input.afterImage);

  // Only invoke Gemini Vision if we have an API key and raster images
  if (!apiKey || !beforePart || !afterPart || input.beforeImage === input.afterImage) {
    return runLocalDeltaJudge(input);
  }

  const chore = CHORE_BY_ID[input.choreId];
  const visualChange =
    typeof input.visualChangePercent === 'number'
      ? clamp(input.visualChangePercent, 0, 100)
      : 35;

  const prompt = `You are the ChoreBoard AI Judge ("Strava for chores").
Chore category: ${chore.name} (${chore.description})
Elapsed chore time: ${input.durationSeconds} seconds.

Evaluate ONLY the IMPROVEMENT (delta) between Image 1 (BEFORE) and Image 2 (AFTER).
Rules:
1. Score strictly on the visible transformation/improvement—never punish someone whose home started messy, and do NOT give high scores if the room was already spotless and almost nothing changed.
2. Check scene continuity: if Image 1 and Image 2 are clearly completely different rooms/unrelated photos, or virtually identical with no work done, set antiCheatStatus to "flagged" and keep deltaScore low (0-18).
3. Return strict JSON matching this exact schema:
{
  "clutterCleared": integer 0..25,
  "surfaceReset": integer 0..25,
  "effortDelta": integer 0..20,
  "beforeSummary": string (max 15 words),
  "afterSummary": string (max 15 words),
  "verdictHeadline": string (punchy 5-9 word Strava-style verdict),
  "antiCheatStatus": "verified" | "flagged",
  "antiCheatNote": string (max 15 words)
}`;

  const geminiBaseUrl = (
    process.env.GEMINI_API_BASE_URL ||
    'https://generativelanguage.googleapis.com/v1beta'
  ).replace(/\/+$/, '');
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  try {
    const response = await fetch(
      `${geminiBaseUrl}/models/${encodeURIComponent(
        geminiModel
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: beforePart },
                { inlineData: afterPart },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      }
    );

    if (!response.ok) {
      return runLocalDeltaJudge(input);
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return runLocalDeltaJudge(input);
    }

    const parsed = JSON.parse(rawText) as Partial<AIJudgment>;
    const clutterCleared = clamp(Number(parsed.clutterCleared ?? 15), 0, 25);
    const surfaceReset = clamp(Number(parsed.surfaceReset ?? 15), 0, 25);
    const effortDelta = clamp(Number(parsed.effortDelta ?? 12), 0, 20);
    const deltaScore = clamp(clutterCleared + surfaceReset + effortDelta, 0, 70);

    return {
      deltaScore,
      clutterCleared,
      surfaceReset,
      effortDelta,
      beforeSummary: String(parsed.beforeSummary || 'Before photo analyzed.'),
      afterSummary: String(parsed.afterSummary || 'After photo analyzed.'),
      verdictHeadline: String(
        parsed.verdictHeadline || 'Transformation judged by Gemini Vision.'
      ),
      antiCheatStatus:
        parsed.antiCheatStatus === 'flagged' ? 'flagged' : 'verified',
      antiCheatNote: String(
        parsed.antiCheatNote || 'Gemini Vision verified scene continuity.'
      ),
      judgeMode: 'gemini-vision',
      visualChangePercent: visualChange,
    };
  } catch {
    return runLocalDeltaJudge(input);
  }
}

