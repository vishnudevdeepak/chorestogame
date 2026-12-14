import React from 'react';
import { computeLeaderboard } from '@shared/constants';
import type { ChorePost, SquadMember } from '@shared/types';

interface LeaderboardPanelProps {
  members: SquadMember[];
  posts: ChorePost[];
  currentUserId: string;
  weekLabel: string;
  weekEndsAt: string;
  losersPenalty: string;
  onEditPenalty: () => void;
}

function getCountdownLabel(weekEndsAt: string): string {
  const diffMs = Math.max(0, new Date(weekEndsAt).getTime() - Date.now());
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days}d ${hours}h left`;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  members,
  posts,
  currentUserId,
  weekLabel,
  weekEndsAt,
  losersPenalty,
  onEditPenalty,
}) => {
  const entries = computeLeaderboard(members, posts);
  const lastPlace = entries[entries.length - 1];

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-gray-200/80 bg-white/90 backdrop-blur-xs">
        <div className="flex items-baseline justify-between border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-gray-900">
              {weekLabel}
            </h3>
            <p className="text-[11px] text-gray-400">Resets weekly</p>
          </div>
          <span className="font-mono text-[11px] font-medium text-gray-400">
            {getCountdownLabel(weekEndsAt)}
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {entries.map((entry) => {
            const isMe = entry.member.id === currentUserId;
            return (
              <div
                key={entry.member.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 ${
                  isMe ? 'bg-orange-50/40' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-4 font-mono text-xs font-bold ${
                      entry.rank === 1
                        ? 'text-orange-500'
                        : entry.isLastPlace
                          ? 'text-red-500'
                          : 'text-gray-400'
                    }`}
                  >
                    {entry.rank}
                  </span>

                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: entry.member.avatarColor }}
                  >
                    {entry.member.initials}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-gray-900">
                        {entry.member.name}
                      </span>
                      {isMe && (
                        <span className="font-mono text-[10px] font-semibold text-orange-600">
                          you
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-gray-400">
                        · {entry.member.streakDays}d
                      </span>
                    </div>

                    <div className="truncate text-[11px] text-gray-400">
                      {entry.titles.join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-mono text-sm font-bold text-gray-900">
                    {entry.weeklyScore}
                  </div>
                  <div className="font-mono text-[10px] text-gray-400">
                    {entry.choreCount}× · Δ{entry.avgDelta}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Loser's Penalty */}
      <div className="rounded-xl border border-red-200/80 bg-red-50/40 px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-red-600">
              Last-place penalty
            </div>
            <p className="mt-1 text-xs font-semibold text-gray-800">{losersPenalty}</p>
            {lastPlace && (
              <p className="mt-1 text-[11px] text-gray-500">
                On the hook: <span className="font-semibold text-gray-800">{lastPlace.member.name}</span> ({lastPlace.weeklyScore} pts)
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onEditPenalty}
            className="shrink-0 text-[11px] font-medium text-gray-500 underline-offset-2 hover:text-gray-800 hover:underline"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
};
