import React, { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  losersPenalty: string;
  hasGeminiKey: boolean;
  onClose: () => void;
  onSave: (payload: { losersPenalty: string; geminiApiKey?: string }) => Promise<void>;
  onResetDemo: () => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  losersPenalty,
  hasGeminiKey,
  onClose,
  onSave,
  onResetDemo,
}) => {
  const [penalty, setPenalty] = useState(losersPenalty);
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        losersPenalty: penalty,
        ...(apiKey.trim() ? { geminiApiKey: apiKey.trim() } : {}),
      });
      setApiKey('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/25 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-base font-bold tracking-tight text-gray-900">
            Squad Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Weekly Loser&apos;s Penalty
            </label>
            <input
              type="text"
              value={penalty}
              onChange={(e) => setPenalty(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2 text-sm text-gray-800 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-gray-700">
              <span>Gemini Vision Key (optional)</span>
              <span className="font-mono text-[11px] font-medium text-gray-400">
                {hasGeminiKey ? 'Connected' : 'Local scorer active'}
              </span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasGeminiKey ? '••••••••••••' : 'Paste API key to enable'}
              className="w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={async () => {
                setSaving(true);
                try {
                  await onResetDemo();
                  onClose();
                } finally {
                  setSaving(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset feed
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
