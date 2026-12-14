import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  CHORE_BY_ID,
  VIBE_VOTES,
  computePostScore,
  computeVibeBonus,
} from '@shared/constants';
import type { ChorePost, SquadMember, VibeVoteType } from '@shared/types';
import { formatDuration, formatRelativeTime } from '../utils/imageDelta';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ChoreIcon, VibeIcon } from './ChoreIcon';

interface ProofFeedProps {
  posts: ChorePost[];
  members: SquadMember[];
  currentUser: SquadMember;
  onVote: (postId: string, vote: VibeVoteType) => Promise<void>;
  onComment: (postId: string, text: string) => Promise<void>;
  onSimulateVotes: (postId: string) => Promise<void>;
  onJumpToCapture: () => void;
}

export const ProofFeed: React.FC<ProofFeedProps> = ({
  posts,
  members,
  currentUser,
  onVote,
  onComment,
  onSimulateVotes,
  onJumpToCapture,
}) => {
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [busyPostId, setBusyPostId] = useState<string | null>(null);

  const memberById = new Map(members.map((m) => [m.id, m]));

  const handleCommentSubmit = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    setBusyPostId(postId);
    try {
      await onComment(postId, text);
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } finally {
      setBusyPostId(null);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200/80 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-gray-800">No chores logged this week yet.</p>
        <button
          type="button"
          onClick={onJumpToCapture}
          className="mt-3 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
        >
          Log first chore
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => {
        const author = memberById.get(post.userId) ?? members[0];
        const chore = CHORE_BY_ID[post.choreId];
        const vibeBonus = computeVibeBonus(post.votes);
        const totalScore = computePostScore(post);
        const isOwnPost = post.userId === currentUser.id;
        const myVote = post.votes[currentUser.id];
        const voteEntries = Object.entries(post.votes);

        return (
          <article
            key={post.id}
            className="rounded-xl border border-gray-200/80 bg-white/90 p-4 space-y-3 backdrop-blur-xs"
          >
            {/* Author Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: author.avatarColor }}
                >
                  {author.initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="font-semibold text-gray-900">{author.name}</span>
                    <span className="text-gray-300">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                      <ChoreIcon choreId={chore.id} className="h-3.5 w-3.5 text-gray-500" />
                      {chore.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-gray-400">
                    <span>{formatRelativeTime(post.createdAt)}</span>
                    <span>·</span>
                    <span>{formatDuration(post.durationSeconds)}</span>
                    <span>·</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        post.judgment.antiCheatStatus === 'verified'
                          ? 'text-emerald-600'
                          : 'text-red-500'
                      }`}
                    >
                      {post.judgment.antiCheatStatus === 'verified' ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )}
                      {post.sessionCode}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-xl font-bold leading-none text-gray-900">
                  {totalScore}
                  <span className="ml-0.5 text-xs font-medium text-gray-400">pts</span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-gray-400">
                  Δ+{post.judgment.deltaScore}{' '}
                  {vibeBonus !== 0 && (
                    <span className={vibeBonus > 0 ? 'text-emerald-600' : 'text-red-500'}>
                      {vibeBonus > 0 ? `+${vibeBonus}` : vibeBonus} vibe
                    </span>
                  )}
                </div>
              </div>
            </div>

            {post.caption && (
              <p className="text-sm text-gray-700">{post.caption}</p>
            )}

            <BeforeAfterSlider
              beforeImage={post.beforeImage}
              afterImage={post.afterImage}
              choreName={chore.name}
            />

            {/* Compact Judge Line */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs">
              <span className="font-medium text-gray-800">
                &ldquo;{post.judgment.verdictHeadline}&rdquo;
              </span>
              <span className="font-mono text-[11px] text-gray-400">
                {post.judgment.visualChangePercent}% visual change
              </span>
            </div>

            {/* Reaction Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(VIBE_VOTES) as VibeVoteType[]).map((voteKey) => {
                  const meta = VIBE_VOTES[voteKey];
                  const count = voteEntries.filter(([, v]) => v === voteKey).length;
                  const selected = myVote === voteKey;
                  return (
                    <button
                      key={voteKey}
                      type="button"
                      disabled={isOwnPost}
                      onClick={() => onVote(post.id, voteKey)}
                      title={isOwnPost ? 'Switch user at top right to vote' : meta.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        selected
                          ? 'border-orange-300 bg-orange-50 text-orange-700'
                          : 'border-gray-200 bg-gray-50/70 text-gray-700 hover:border-gray-300 hover:bg-gray-100'
                      } disabled:cursor-not-allowed disabled:opacity-55`}
                    >
                      <VibeIcon vote={voteKey} className="h-3.5 w-3.5" />
                      <span>{meta.label}</span>
                      <span className="font-mono text-[11px] text-gray-400">{count}</span>
                    </button>
                  );
                })}
              </div>

              {voteEntries.length < members.length - 1 && (
                <button
                  type="button"
                  onClick={() => onSimulateVotes(post.id)}
                  className="text-[11px] font-medium text-gray-400 underline-offset-2 hover:text-gray-700 hover:underline"
                >
                  Simulate votes
                </button>
              )}
            </div>

            {/* Comments */}
            <div className="space-y-2 border-t border-gray-100 pt-2.5">
              {post.comments.map((c) => {
                const commenter = memberById.get(c.userId);
                return (
                  <div key={c.id} className="text-xs text-gray-600">
                    <strong className="font-semibold text-gray-900">
                      {commenter?.name || 'Friend'}
                    </strong>{' '}
                    {c.text}
                  </div>
                );
              })}

              <form
                onSubmit={(e) => handleCommentSubmit(e, post.id)}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={commentDrafts[post.id] || ''}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder={`Comment as ${currentUser.name}…`}
                  className="flex-1 rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 py-1.5 text-xs text-gray-800 placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:outline-none"
                />
                {(commentDrafts[post.id] || '').trim() && (
                  <button
                    type="submit"
                    disabled={busyPostId === post.id}
                    className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600"
                  >
                    Post
                  </button>
                )}
              </form>
            </div>
          </article>
        );
      })}
    </div>
  );
};
