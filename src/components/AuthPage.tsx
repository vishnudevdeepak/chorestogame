import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import type { SquadMember, SquadState } from '@shared/types';
import { apiUrl } from '../utils/api';

export type AuthScreen = 'welcome' | 'login' | 'signup';

interface AuthPageProps {
  initialScreen?: AuthScreen;
  onAuthenticated: (member: SquadMember, nextState: SquadState) => void;
  onCancel: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialScreen = 'signup',
  onAuthenticated,
  onCancel,
}) => {
  const [screen, setScreen] = useState<AuthScreen>(initialScreen);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const switchScreen = (next: AuthScreen) => {
    setErrorMsg(null);
    setScreen(next);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = (await res.json()) as {
        member?: SquadMember;
        state?: SquadState;
        error?: string;
      };
      if (!res.ok || !data.member || !data.state) {
        throw new Error(data.error || 'Could not create account');
      }
      onAuthenticated(data.member, data.state);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        member?: SquadMember;
        state?: SquadState;
        error?: string;
      };
      if (!res.ok || !data.member || !data.state) {
        throw new Error(data.error || 'Could not sign in');
      }
      onAuthenticated(data.member, data.state);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSocialLogin = async (provider: 'facebook' | 'google') => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const demoEmail = provider === 'google' ? 'alex' : 'maya';
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: 'demo-oauth-session' }),
      });
      const data = (await res.json()) as {
        member?: SquadMember;
        state?: SquadState;
        error?: string;
      };
      if (!res.ok || !data.member || !data.state) {
        throw new Error(data.error || 'Social sign-in failed');
      }
      onAuthenticated(data.member, data.state);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Social sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[400px] py-2">
      {/* Subtle top return bar + screen pills */}
      <div className="mb-3 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-white/80 p-0.5 text-[11px] font-medium">
          {(['welcome', 'login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchScreen(tab)}
              className={`rounded-full px-2.5 py-1 capitalize transition ${
                screen === tab
                  ? 'bg-orange-50 text-orange-600 font-semibold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'signup' ? 'Sign Up' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Card matching screenshot structure in ChoreBoard light UI */}
      <div className="rounded-2xl border border-gray-200/80 bg-white/90 px-8 py-10 shadow-sm backdrop-blur-xs">
        {errorMsg && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600">
            {errorMsg}
          </div>
        )}

        {/* SCREEN 1: WELCOME */}
        {screen === 'welcome' && (
          <div className="flex min-h-[430px] flex-col items-center justify-between text-center">
            <div className="pt-4">
              <div className="inline-flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-[3px] bg-orange-500" />
                <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                  ChoreBoard
                </span>
              </div>
            </div>

            {/* Clean daylight vector scene inspired by the welcome card */}
            <div className="my-6">
              <svg
                viewBox="0 0 180 140"
                className="mx-auto h-36 w-44"
                aria-hidden="true"
              >
                <rect x="28" y="48" width="124" height="72" rx="14" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="2" />
                <rect x="44" y="64" width="52" height="8" rx="4" fill="#FB923C" />
                <rect x="44" y="80" width="76" height="7" rx="3.5" fill="#E5E7EB" />
                <rect x="44" y="94" width="60" height="7" rx="3.5" fill="#E5E7EB" />
                <circle cx="130" cy="34" r="18" fill="#F97316" />
                <path
                  d="M122 34 L127.5 39.5 L139 28"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="42" cy="34" r="10" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="1.5" />
                <circle cx="136" cy="96" r="10" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.5" />
              </svg>
            </div>

            <div className="w-full space-y-5">
              <p className="text-sm font-medium text-gray-600">
                Prove your chores with friends
              </p>

              <button
                type="button"
                onClick={() => switchScreen('signup')}
                className="w-full rounded-full bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.99]"
              >
                Get Started
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 2: LOGIN NOW */}
        {screen === 'login' && (
          <div className="flex flex-col">
            <h2 className="text-center text-2xl font-bold tracking-tight text-gray-900">
              Login Now
            </h2>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email or username"
                  className="w-full border-b border-gray-300 bg-transparent pb-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full border-b border-gray-300 bg-transparent pb-2 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 bottom-2 text-gray-500 hover:text-gray-800"
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-2 w-full rounded-full bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
              >
                {busy ? 'Signing in…' : 'Login'}
              </button>
            </form>

            <div className="my-5 text-center text-xs text-gray-400">Or login with</div>

            <div className="space-y-2.5">
              <SocialButton
                provider="facebook"
                disabled={busy}
                onClick={() => handleSocialLogin('facebook')}
              />
              <SocialButton
                provider="google"
                disabled={busy}
                onClick={() => handleSocialLogin('google')}
              />
            </div>

            <p className="mt-6 text-center text-xs font-medium text-gray-500">
              Don&apos;t have an account ?
            </p>

            <button
              type="button"
              onClick={() => switchScreen('signup')}
              className="mt-3 w-full rounded-full bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Sign Up
            </button>
          </div>
        )}

        {/* SCREEN 3: SIGNUP NOW */}
        {screen === 'signup' && (
          <div className="flex flex-col">
            <h2 className="text-center text-2xl font-bold tracking-tight text-gray-900">
              SignUp Now
            </h2>

            <form id="choreboard-signup-form" onSubmit={handleSignup} className="mt-8 space-y-5">
              <div>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full border-b border-gray-300 bg-transparent pb-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full border-b border-gray-300 bg-transparent pb-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full border-b border-gray-300 bg-transparent pb-2 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 bottom-2 text-gray-500 hover:text-gray-800"
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>
            </form>

            <div className="my-6 text-center text-xs text-gray-400">Or login with</div>

            <div className="space-y-2.5">
              <SocialButton
                provider="facebook"
                disabled={busy}
                onClick={() => handleSocialLogin('facebook')}
              />
              <SocialButton
                provider="google"
                disabled={busy}
                onClick={() => handleSocialLogin('google')}
              />
            </div>

            <button
              type="submit"
              form="choreboard-signup-form"
              disabled={busy}
              className="mt-6 w-full rounded-full bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {busy ? 'Creating account…' : 'Sign Up'}
            </button>

            <button
              type="button"
              onClick={() => switchScreen('login')}
              className="mt-4 text-center text-xs font-medium text-gray-500 hover:text-gray-900"
            >
              Already have an account? Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const SocialButton: React.FC<{
  provider: 'facebook' | 'google';
  disabled?: boolean;
  onClick: () => void;
}> = ({ provider, disabled, onClick }) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-full border border-gray-200 bg-gray-50/80 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
    >
      {provider === 'facebook' ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            d="M13.5 19v-6h2l.3-2.3h-2.3V9.3c0-.7.2-1.1 1.2-1.1h1.2V6.1c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.7H9v2.3h2.1v6h2.4Z"
            fill="#FFFFFF"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.7-5.5 3.7-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.2 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12Z"
          />
          <path
            fill="#34A853"
            d="M3.4 7.4l3.2 2.3C7.5 7.5 9.6 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.2 14.6 2.3 12 2.3 8.3 2.3 5 4.4 3.4 7.4Z"
          />
          <path
            fill="#FBBC05"
            d="M12 21.7c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.5-1.8.9-3.3.9-2.5 0-4.6-1.7-5.4-4l-3.2 2.5c1.6 3.1 4.9 5.3 8.6 5.3Z"
          />
          <path
            fill="#4285F4"
            d="M21.3 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.2 2.9l2.9 2.4c1.7-1.6 3.1-4 3.1-7.6Z"
          />
        </svg>
      )}
      <span>{provider === 'facebook' ? 'Login with Facebook' : 'Login with Google'}</span>
    </button>
  );
};

