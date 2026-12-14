import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Camera,
  FlipHorizontal,
  ShieldAlert,
  ShieldCheck,
  Video,
  VideoOff,
} from 'lucide-react';
import { CHORE_BY_ID, CHORE_MENU } from '@shared/constants';
import { getDemoSceneSvg } from '@shared/demoScenes';
import type { AIJudgment, ChorePost, ChoreType, SquadMember } from '@shared/types';
import {
  captureWatermarkedFromSource,
  computeImageDeltaMetrics,
  formatDuration,
  generateSessionCode,
} from '../utils/imageDelta';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ChoreIcon } from './ChoreIcon';
import { apiUrl } from '../utils/api';

interface ChoreCaptureFlowProps {
  currentUser: SquadMember;
  onPublished: (post: ChorePost) => void;
}

type FlowStage = 'pick' | 'before' | 'doing' | 'judging' | 'verdict';

export const ChoreCaptureFlow: React.FC<ChoreCaptureFlowProps> = ({
  currentUser,
  onPublished,
}) => {
  const [stage, setStage] = useState<FlowStage>('pick');
  const [choreId, setChoreId] = useState<ChoreType>('dishes');
  const [sessionCode, setSessionCode] = useState<string>(() => generateSessionCode());

  const [useDemoSim, setUseDemoSim] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [liveClock, setLiveClock] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const demoImgRef = useRef<HTMLImageElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [beforeShot, setBeforeShot] = useState<{ dataUrl: string; timestamp: string } | null>(null);
  const [afterShot, setAfterShot] = useState<{ dataUrl: string; timestamp: string } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerBoostSeconds, setTimerBoostSeconds] = useState<number>(0);
  const [judgment, setJudgment] = useState<AIJudgment | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveClock(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (stage !== 'doing') return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    const needsCamera = (stage === 'before' || stage === 'doing') && !useDemoSim;
    if (!needsCamera) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    async function startCamera() {
      setCameraError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera unavailable — switched to demo feed.');
        setUseDemoSim(true);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!cancelled) {
          setCameraError('No camera detected — using demo feed.');
          setUseDemoSim(true);
        }
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [stage, useDemoSim, facingMode]);

  const startChore = (id: ChoreType) => {
    setChoreId(id);
    setSessionCode(generateSessionCode());
    setBeforeShot(null);
    setAfterShot(null);
    setElapsedSeconds(0);
    setTimerBoostSeconds(0);
    setJudgment(null);
    setCaption('');
    setErrorMsg(null);
    setStage('before');
  };

  const resetToMenu = () => {
    setStage('pick');
    setBeforeShot(null);
    setAfterShot(null);
    setJudgment(null);
    setErrorMsg(null);
  };

  const captureBefore = async () => {
    setErrorMsg(null);
    try {
      const source = useDemoSim ? demoImgRef.current : videoRef.current;
      if (!source) throw new Error('Camera feed not ready.');
      const shot = await captureWatermarkedFromSource(
        source,
        sessionCode,
        'BEFORE',
        !useDemoSim && facingMode === 'user'
      );
      setBeforeShot(shot);
      setElapsedSeconds(0);
      setTimerBoostSeconds(0);
      setStage('doing');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to capture photo.');
    }
  };

  const captureAfterAndJudge = async () => {
    if (!beforeShot) return;
    setErrorMsg(null);
    try {
      const source = useDemoSim ? demoImgRef.current : videoRef.current;
      if (!source) throw new Error('Camera feed not ready.');
      const shot = await captureWatermarkedFromSource(
        source,
        sessionCode,
        'AFTER',
        !useDemoSim && facingMode === 'user'
      );
      setAfterShot(shot);
      setStage('judging');

      const totalDuration = Math.max(4, elapsedSeconds + timerBoostSeconds);
      const metrics = await computeImageDeltaMetrics(beforeShot.dataUrl, shot.dataUrl);

      const res = await fetch(apiUrl('/api/judge'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          choreId,
          beforeImage: beforeShot.dataUrl,
          afterImage: shot.dataUrl,
          durationSeconds: totalDuration,
          visualChangePercent: metrics.visualChangePercent,
          clutterReduction: metrics.clutterReduction,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Scoring failed');
      }

      const data = (await res.json()) as { judgment: AIJudgment };
      setJudgment(data.judgment);
      setStage('verdict');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to score chore.');
      setStage('doing');
    }
  };

  const publishPost = async (simulateVotes: boolean) => {
    if (!beforeShot || !afterShot || !judgment) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const totalDuration = Math.max(4, elapsedSeconds + timerBoostSeconds);
      const res = await fetch(apiUrl('/api/posts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          choreId,
          beforeImage: beforeShot.dataUrl,
          afterImage: afterShot.dataUrl,
          beforeTimestamp: beforeShot.timestamp,
          afterTimestamp: afterShot.timestamp,
          durationSeconds: totalDuration,
          sessionCode,
          caption: caption.trim() || undefined,
          judgment,
        }),
      });

      if (!res.ok) throw new Error('Failed to post');

      const data = (await res.json()) as { post: ChorePost };

      if (simulateVotes) {
        await fetch(apiUrl(`/api/posts/${data.post.id}/simulate-votes`), {
          method: 'POST',
        });
      }

      if (judgment.antiCheatStatus === 'verified') {
        confetti({
          particleCount: 55,
          spread: 55,
          origin: { y: 0.72 },
          colors: ['#F97316', '#22C55E', '#3B82F6'],
        });
      }

      onPublished(data.post);
      resetToMenu();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to post');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedChore = CHORE_BY_ID[choreId];
  const demoSceneSrc = getDemoSceneSvg(choreId, stage === 'doing' ? 'after' : 'before');

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
          {errorMsg}
        </div>
      )}

      {/* STAGE 1: PICK A CHORE */}
      {stage === 'pick' && (
        <div className="rounded-xl border border-gray-200/80 bg-white/90 p-5 backdrop-blur-xs">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h2 className="text-base font-bold tracking-tight text-gray-900">
                What are you tackling?
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Scored on visible improvement, not how clean your place started.
              </p>
            </div>
            <span className="hidden font-mono text-[11px] text-gray-400 sm:inline">
              {currentUser.name}
            </span>
          </div>

          <div className="divide-y divide-gray-100 border-y border-gray-100">
            {CHORE_MENU.map((chore) => (
              <button
                key={chore.id}
                type="button"
                onClick={() => startChore(chore.id)}
                className="group flex w-full items-center justify-between gap-4 rounded-lg px-2 py-3.5 text-left transition hover:bg-gray-50 -mx-2"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700 group-hover:bg-orange-50 group-hover:text-orange-600">
                    <ChoreIcon choreId={chore.id} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 group-hover:text-orange-600">
                      {chore.name}
                    </div>
                    <div className="truncate text-xs text-gray-500">
                      {chore.description}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-xs text-gray-400">
                    ~{chore.targetMinutes}m
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition group-hover:border-orange-300 group-hover:bg-orange-50 group-hover:text-orange-600">
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STAGE 2 & 3: IN-APP CAMERA */}
      {(stage === 'before' || stage === 'doing') && (
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={resetToMenu}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <ChoreIcon choreId={selectedChore.id} className="h-3.5 w-3.5" />
              {selectedChore.name}
            </button>

            <div className="flex items-center gap-2">
              {stage === 'doing' && (
                <span className="rounded-md bg-orange-50 px-2 py-0.5 font-mono text-xs font-semibold text-orange-600">
                  {formatDuration(elapsedSeconds + timerBoostSeconds)}
                </span>
              )}
              {!useDemoSim && (
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-50"
                >
                  <FlipHorizontal className="h-3 w-3" />
                  Flip
                </button>
              )}
              <button
                type="button"
                onClick={() => setUseDemoSim((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                  useDemoSim
                    ? 'border-orange-200 bg-orange-50 text-orange-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {useDemoSim ? <VideoOff className="h-3 w-3" /> : <Video className="h-3 w-3" />}
                Demo cam
              </button>
            </div>
          </div>

          {cameraError && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-[11px] text-gray-500">
              {cameraError}
            </div>
          )}

          {/* Viewfinder */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-gray-200 bg-slate-100">
            {useDemoSim ? (
              <img
                ref={demoImgRef}
                src={demoSceneSrc}
                alt="Camera viewfinder"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  facingMode === 'user' ? '-scale-x-100' : ''
                }`}
              />
            )}

            <div className="pointer-events-none absolute left-3 bottom-3 flex items-center gap-1.5 rounded-md bg-white/90 px-2 py-1 font-mono text-[10px] text-gray-700 shadow-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  stage === 'before' ? 'bg-orange-500' : 'bg-emerald-500'
                }`}
              />
              {liveClock} · {sessionCode}
            </div>

            <div className="pointer-events-none absolute right-3 top-3 rounded-md bg-white/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-gray-700 shadow-xs">
              {stage === 'before' ? '1 / 2 Before' : '2 / 2 After'}
            </div>

            {stage === 'doing' && beforeShot && (
              <div className="absolute left-3 top-3 w-24 overflow-hidden rounded-lg border-2 border-white shadow-md sm:w-28">
                <img
                  src={beforeShot.dataUrl}
                  alt="Before baseline"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Shutter / Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-gray-400">
              {stage === 'before'
                ? 'In-app camera only · timestamp locked on snap'
                : 'Keep roughly the same angle as your before photo'}
            </span>

            <div className="flex items-center gap-2 ml-auto">
              {stage === 'doing' && useDemoSim && (
                <button
                  type="button"
                  onClick={() => setTimerBoostSeconds((b) => b + 180)}
                  className="rounded-lg border border-gray-200 px-2.5 py-2 font-mono text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  +3m
                </button>
              )}

              <button
                type="button"
                onClick={stage === 'before' ? captureBefore : captureAfterAndJudge}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition active:scale-[0.98] ${
                  stage === 'before'
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <Camera className="h-4 w-4" />
                {stage === 'before' ? 'Snap before' : 'Snap after & score'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3.5: SCORING */}
      {stage === 'judging' && (
        <div className="rounded-xl border border-gray-200/80 bg-white py-16 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-orange-500" />
          <p className="mt-3 text-sm font-semibold text-gray-800">
            Scoring before &amp; after…
          </p>
        </div>
      )}

      {/* STAGE 4: VERDICT + POST */}
      {stage === 'verdict' && beforeShot && afterShot && judgment && (
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 space-y-4">
          <BeforeAfterSlider
            beforeImage={beforeShot.dataUrl}
            afterImage={afterShot.dataUrl}
            choreName={selectedChore.name}
          />

          <div className="flex items-start justify-between gap-4 border-t border-gray-100 pt-3.5">
            <div className="space-y-1">
              <div className="text-sm font-bold text-gray-900">
                {judgment.verdictHeadline}
              </div>
              <p className="font-mono text-[11px] text-gray-500">
                Clutter {judgment.clutterCleared}/25 · Surface {judgment.surfaceReset}/25 · Effort{' '}
                {judgment.effortDelta}/20 ·{' '}
                {formatDuration(Math.max(4, elapsedSeconds + timerBoostSeconds))}
              </p>
              <div
                className={`inline-flex items-center gap-1 pt-0.5 text-[11px] font-medium ${
                  judgment.antiCheatStatus === 'verified'
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {judgment.antiCheatStatus === 'verified' ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                {judgment.antiCheatNote}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <div className="font-mono text-2xl font-bold leading-none text-orange-600">
                +{judgment.deltaScore}
              </div>
              <div className="mt-1 font-mono text-[10px] text-gray-400">/ 70 pts</div>
            </div>
          </div>

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={120}
            placeholder="Add a note for the feed (optional)"
            className="w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={resetToMenu}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Retake
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => publishPost(true)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Post + demo votes
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => publishPost(false)}
                className="rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {submitting ? 'Posting…' : 'Post to feed'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
