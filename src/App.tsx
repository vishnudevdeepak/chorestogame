import { useEffect, useState } from 'react';
import { Settings } from 'lucide-react';
import {
  IconCamera,
  IconLayoutList,
  IconTrophy,
} from '@tabler/icons-react';
import type { SquadMember, SquadState, VibeVoteType } from '@shared/types';
import { BackgroundCubesGrid } from '@/components/ui/background-cubes-grid';
import { FloatingNav } from '@/components/ui/floating-navbar';
import { ChoreCaptureFlow } from './components/ChoreCaptureFlow';
import { ProofFeed } from './components/ProofFeed';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { SettingsModal } from './components/SettingsModal';
import { AuthPage } from './components/AuthPage';

type ActiveTab = 'capture' | 'feed' | 'leaderboard' | 'auth';

export function App() {
  const [state, setState] = useState<SquadState | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('capture');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('user') || 'alex';
  });

  useEffect(() => {
    let mounted = true;

    fetch('/api/state')
      .then((r) => r.json())
      .then((data: SquadState) => {
        if (mounted) setState(data);
      })
      .catch(() => {});

    const es = new EventSource('/api/events');
    es.onmessage = (evt) => {
      try {
        const next = JSON.parse(evt.data) as SquadState;
        if (mounted) setState(next);
      } catch {
        // Ignore heartbeat
      }
    };

    return () => {
      mounted = false;
      es.close();
    };
  }, []);

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafaf9] text-xs font-medium text-gray-500">
        Loading ChoreBoard…
      </div>
    );
  }

  const currentUser =
    state.members.find((m) => m.id === currentUserId) ?? state.members[0];

  const handleVote = async (postId: string, vote: VibeVoteType) => {
    const res = await fetch(`/api/posts/${postId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterId: currentUser.id, vote }),
    });
    if (res.ok) setState(await res.json());
  };

  const handleComment = async (postId: string, text: string) => {
    const res = await fetch(`/api/posts/${postId}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, text }),
    });
    if (res.ok) setState(await res.json());
  };

  const handleSimulateVotes = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}/simulate-votes`, {
      method: 'POST',
    });
    if (res.ok) setState(await res.json());
  };

  const handleSaveSettings = async (payload: {
    losersPenalty: string;
    geminiApiKey?: string;
  }) => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) setState(await res.json());
  };

  const handleResetDemo = async () => {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.ok) setState(await res.json());
  };

  const handleAuthSuccess = (member: SquadMember, nextState: SquadState) => {
    setState(nextState);
    setCurrentUserId(member.id);
    setActiveTab('capture');
  };

  const navItems = [
    {
      name: 'Log Chore',
      link: '#capture',
      icon: <IconCamera className="h-4 w-4 text-neutral-500 dark:text-white" />,
    },
    {
      name: `Feed (${state.posts.length})`,
      link: '#feed',
      icon: <IconLayoutList className="h-4 w-4 text-neutral-500 dark:text-white" />,
    },
    {
      name: 'Board',
      link: '#leaderboard',
      icon: <IconTrophy className="h-4 w-4 text-neutral-500 dark:text-white" />,
    },
  ];

  const handleNav = (link: string) => {
    if (link === '#capture') setActiveTab('capture');
    else if (link === '#feed') setActiveTab('feed');
    else if (link === '#leaderboard') setActiveTab('leaderboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative isolate min-h-screen text-gray-800">
      <BackgroundCubesGrid className="fixed inset-0 -z-10" />

      <FloatingNav
        alwaysVisible
        className="top-4"
        navItems={navItems}
        activeLink={`#${activeTab}`}
        onNavigate={handleNav}
        leadingSlot={
          <div className="flex items-center gap-2 pl-2.5 pr-1">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-orange-500" />
            <span className="hidden text-xs font-bold tracking-tight text-neutral-900 sm:inline">
              ChoreBoard
            </span>
          </div>
        }
        ctaSlot={
          <div className="flex items-center gap-1.5 pr-0.5">
            <select
              aria-label="Active squad member"
              value={currentUser.id}
              onChange={(e) => setCurrentUserId(e.target.value)}
              className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-800 focus:outline-none hover:bg-neutral-200/70"
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.streakDays}d)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setActiveTab('auth');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/20"
            >
              Sign Up
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-full bg-neutral-100 p-2 text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900"
              title="Settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {/* Main Layout */}
      {activeTab === 'auth' ? (
        <main className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6">
          <AuthPage
            initialScreen="signup"
            onAuthenticated={handleAuthSuccess}
            onCancel={() => setActiveTab('capture')}
          />
        </main>
      ) : (
        <main
          className={`mx-auto grid max-w-6xl gap-6 px-4 pt-24 pb-10 sm:px-6 ${
            activeTab === 'leaderboard'
              ? 'max-w-3xl grid-cols-1'
              : 'lg:grid-cols-[1.55fr_1fr]'
          }`}
        >
          <section className="min-w-0">
            {activeTab === 'capture' && (
              <ChoreCaptureFlow
                currentUser={currentUser}
                onPublished={() => setActiveTab('feed')}
              />
            )}

            {activeTab === 'feed' && (
              <ProofFeed
                posts={state.posts}
                members={state.members}
                currentUser={currentUser}
                onVote={handleVote}
                onComment={handleComment}
                onSimulateVotes={handleSimulateVotes}
                onJumpToCapture={() => setActiveTab('capture')}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardPanel
                members={state.members}
                posts={state.posts}
                currentUserId={currentUser.id}
                weekLabel={state.weekLabel}
                weekEndsAt={state.weekEndsAt}
                losersPenalty={state.losersPenalty}
                onEditPenalty={() => setSettingsOpen(true)}
              />
            )}
          </section>

          {activeTab !== 'leaderboard' && (
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <LeaderboardPanel
                  members={state.members}
                  posts={state.posts}
                  currentUserId={currentUser.id}
                  weekLabel={state.weekLabel}
                  weekEndsAt={state.weekEndsAt}
                  losersPenalty={state.losersPenalty}
                  onEditPenalty={() => setSettingsOpen(true)}
                />
              </div>
            </aside>
          )}
        </main>
      )}

      <SettingsModal
        open={settingsOpen}
        losersPenalty={state.losersPenalty}
        hasGeminiKey={state.hasGeminiKey}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}

export default App;
