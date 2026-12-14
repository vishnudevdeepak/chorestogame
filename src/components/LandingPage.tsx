import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Users, Zap } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface LandingPageProps {
  signedInUserName?: string | null;
  onSignUp: () => void;
  onStartChore: () => void;
  onViewFeed: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  signedInUserName = null,
  onSignUp,
  onStartChore,
  onViewFeed,
}) => {
  return (
    <div className="space-y-10 py-4 sm:py-8">
      {/* Hero Section */}
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.22fr] lg:gap-12">
        {/* Left Copy & Sign Up CTA */}
        <div className="space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-3 py-1 text-xs font-semibold text-orange-700">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Strava for Chores
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl leading-[1.08]">
            See the <span className="text-orange-500">Difference</span> Instantly
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-gray-600 sm:text-base">
            Snap a live before and after, get judged purely on improvement, and climb the weekly leaderboard with friends.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {signedInUserName ? (
              <button
                type="button"
                onClick={onStartChore}
                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.99]"
              >
                Continue as {signedInUserName}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onSignUp}
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.99]"
                >
                  Sign Up Free
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onStartChore}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/90 px-5 py-3 text-sm font-semibold text-gray-800 backdrop-blur-xs transition hover:bg-gray-50"
                >
                  Try Dish Demo
                </button>
              </>
            )}
          </div>

          <p className="text-xs text-gray-400">
            In-app camera proof · Weekly resets ·{' '}
            <button
              type="button"
              onClick={onViewFeed}
              className="font-medium text-gray-600 underline-offset-2 hover:text-orange-600 hover:underline"
            >
              Browse squad feed
            </button>
          </p>
        </div>

        {/* Right Interactive Real-Photo Dishwasher Slider */}
        <div className="rounded-2xl border border-gray-200/80 bg-white/90 p-3.5 shadow-sm backdrop-blur-xs">
          <BeforeAfterSlider
            beforeImage="/images/dishes-before.jpg"
            afterImage="/images/dishes-after.jpg"
            choreName="Dishes"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">Dishes Reset</span>
              <span className="font-mono text-[11px] text-gray-400">14m · Live Delta</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="rounded-md bg-orange-50 px-2 py-0.5 font-bold text-orange-600">
                +64 / 70 AI
              </span>
              <span className="text-emerald-600 font-semibold">Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Highlights Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white/90 p-3.5 backdrop-blur-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Zap className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-bold text-gray-900">Instant Comparison</div>
            <div className="text-[11px] text-gray-500">Swipe before &amp; after live</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white/90 p-3.5 backdrop-blur-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-bold text-gray-900">Fair Delta Scoring</div>
            <div className="text-[11px] text-gray-500">Progress over perfection</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white/90 p-3.5 backdrop-blur-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-bold text-gray-900">Friend Vibe Votes</div>
            <div className="text-[11px] text-gray-500">Weekly streaks &amp; stakes</div>
          </div>
        </div>

        <button
          type="button"
          onClick={signedInUserName ? onStartChore : onSignUp}
          className="flex items-center justify-between gap-3 rounded-xl border border-orange-200/80 bg-orange-50/75 p-3.5 text-left backdrop-blur-xs transition hover:bg-orange-100/70"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-orange-600 shadow-2xs">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-gray-900">
                {signedInUserName ? `Signed in as ${signedInUserName}` : 'Join the squad'}
              </div>
              <div className="text-[11px] text-orange-700 font-medium">
                {signedInUserName ? 'Open ChoreBoard →' : 'Create account →'}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

