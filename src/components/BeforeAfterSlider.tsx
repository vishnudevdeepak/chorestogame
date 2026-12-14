import React, { useRef, useState } from 'react';
import { Columns2, SlidersHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  choreName: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  choreName,
}) => {
  const [split, setSplit] = useState(50);
  const [mode, setMode] = useState<'slider' | 'side'>('slider');
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="space-y-1.5">
      {mode === 'side' ? (
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <img
              src={beforeImage}
              alt={`${choreName} before`}
              className="aspect-[16/10] w-full object-cover"
              draggable={false}
            />
            <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-gray-700 shadow-xs">
              Before
            </span>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <img
              src={afterImage}
              alt={`${choreName} after`}
              className="aspect-[16/10] w-full object-cover"
              draggable={false}
            />
            <span className="absolute left-2 top-2 rounded bg-emerald-50/95 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-700 shadow-xs">
              After
            </span>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative aspect-[16/10] w-full cursor-ew-resize select-none overflow-hidden rounded-lg border border-gray-200 bg-gray-50 touch-none"
        >
          <img
            src={afterImage}
            alt={`${choreName} after`}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />

          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <img
              src={beforeImage}
              alt={`${choreName} before`}
              className="h-full w-full object-cover"
              draggable={false}
            />
          </div>

          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-gray-700 shadow-xs">
            Before
          </span>
          <span className="pointer-events-none absolute right-2.5 top-2.5 rounded bg-emerald-50/95 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-700 shadow-xs">
            After
          </span>

          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.28)]"
            style={{ left: `${split}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm">
              <span className="font-mono text-[10px] font-bold">⇄</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-[11px] text-gray-400">
        <span>{mode === 'slider' ? 'Drag to compare before & after' : 'Side-by-side view'}</span>
        <button
          type="button"
          onClick={() => setMode((m) => (m === 'slider' ? 'side' : 'slider'))}
          className="inline-flex items-center gap-1 font-medium text-gray-600 hover:text-orange-600"
        >
          {mode === 'slider' ? (
            <>
              <Columns2 className="h-3 w-3" />
              Split view
            </>
          ) : (
            <>
              <SlidersHorizontal className="h-3 w-3" />
              Slider
            </>
          )}
        </button>
      </div>
    </div>
  );
};
