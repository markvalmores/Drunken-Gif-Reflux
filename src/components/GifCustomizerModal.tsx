import { useRef, useState } from 'react';
import { Upload, Trash2, X } from 'lucide-react';
import { DEFAULT_OPPONENT_PORTRAIT, FALLBACK_OPPONENT_PORTRAIT } from '../game/data';
import type { GifAssetMap, GifMoodSlot } from '../game/types';

interface GifCustomizerModalProps {
  open: boolean;
  onClose: () => void;
  gifAssets: GifAssetMap;
  characterName: string;
  characterTagline: string;
  onUpdateIdentity: (name: string, tagline: string) => void;
  onUploadSlot: (slot: GifMoodSlot, file: File) => Promise<void>;
  onClearSlot: (slot: GifMoodSlot) => Promise<void>;
  onResetAllGifs: () => Promise<void>;
}

const SLOTS: { slot: GifMoodSlot; title: string; subtitle: string; fallbackNote: string }[] = [
  {
    slot: 'idle',
    title: 'Main / Idle GIF',
    subtitle: 'Default look during pours and card play.',
    fallbackNote: 'Uses default bartender portrait if empty.',
  },
  {
    slot: 'tipsy',
    title: 'Tipsy GIF',
    subtitle: 'Triggers around 42%+ intoxication.',
    fallbackNote: 'Falls back to Main GIF with sway motion.',
  },
  {
    slot: 'drunk',
    title: 'Drunk / Overkill GIF',
    subtitle: 'Triggers at 78%+ or when knocked out.',
    fallbackNote: 'Falls back to Main GIF with heavy wobble.',
  },
  {
    slot: 'smug',
    title: 'Smug / Victory GIF',
    subtitle: 'Triggers on house rules or when you lose.',
    fallbackNote: 'Falls back to Main GIF with bounce.',
  },
  {
    slot: 'player',
    title: 'Your Avatar GIF',
    subtitle: 'Shown beside your intoxication meter.',
    fallbackNote: 'Optional — uses initials if empty.',
  },
];

export function GifCustomizerModal({
  open,
  onClose,
  gifAssets,
  characterName,
  characterTagline,
  onUpdateIdentity,
  onUploadSlot,
  onClearSlot,
  onResetAllGifs,
}: GifCustomizerModalProps) {
  const [nameInput, setNameInput] = useState(characterName);
  const [taglineInput, setTaglineInput] = useState(characterTagline);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busySlot, setBusySlot] = useState<GifMoodSlot | null>(null);
  const [defaultPreviewFailed, setDefaultPreviewFailed] = useState(false);
  const inputRefs = useRef<Partial<Record<GifMoodSlot, HTMLInputElement | null>>>({});

  if (!open) return null;

  async function handleFileChange(slot: GifMoodSlot, file: File | undefined) {
    if (!file) return;
    setErrorMsg(null);
    setBusySlot(slot);
    try {
      await onUploadSlot(slot, file);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusySlot(null);
    }
  }

  function handleSaveIdentity() {
    const cleanName = nameInput.trim() || 'Femme Soule';
    const cleanTag = taglineInput.trim() || 'Bartender of the Ninth Lounge';
    onUpdateIdentity(cleanName, cleanTag);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gif-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/85"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto glass-scrollbar rounded-xl bg-[#140b11] border border-[#f472b6]/40 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#140b11] border-b border-[#f472b6]/20">
          <div>
            <h2 id="gif-studio-title" className="font-display text-xl font-semibold text-[#fdf2f8]">
              Character GIF Studio
            </h2>
            <p className="text-xs text-[#c4a3b6] mt-0.5">
              Upload one GIF to replace everything, or assign separate mood reactions. Stored privately in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close GIF Studio"
            className="p-2 rounded-lg border border-[#f472b6]/25 text-[#fbcfe8] hover:bg-[#281522] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Identity fields */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <label className="block text-xs text-[#c4a3b6]">
              Character name
              <input
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={handleSaveIdentity}
                placeholder="Femme Soule"
                className="mt-1.5 w-full rounded-lg bg-[#090609] border border-[#f472b6]/30 px-3 py-2 text-sm text-[#fdf2f8] focus:outline-none focus:border-[#fbcfe8]"
              />
            </label>
            <label className="block text-xs text-[#c4a3b6]">
              Title or tagline
              <input
                type="text"
                maxLength={48}
                value={taglineInput}
                onChange={(e) => setTaglineInput(e.target.value)}
                onBlur={handleSaveIdentity}
                placeholder="Bartender of the Ninth Lounge"
                className="mt-1.5 w-full rounded-lg bg-[#090609] border border-[#f472b6]/30 px-3 py-2 text-sm text-[#fdf2f8] focus:outline-none focus:border-[#fbcfe8]"
              />
            </label>
            <button
              type="button"
              onClick={handleSaveIdentity}
              className="px-4 py-2 rounded-lg bg-[#f472b6] text-[#0d080c] text-sm font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
            >
              Save Name
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-[#3c1428] border border-[#db2777]/60 px-4 py-2.5 text-xs text-[#ff99c8]">
              {errorMsg}
            </div>
          )}

          {/* Mood GIF upload grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SLOTS.map(({ slot, title, subtitle, fallbackNote }) => {
              const current = gifAssets[slot];
              const defaultSrc = defaultPreviewFailed
                ? FALLBACK_OPPONENT_PORTRAIT
                : DEFAULT_OPPONENT_PORTRAIT;
              const preview = current || (slot === 'idle' ? defaultSrc : null);
              return (
                <div
                  key={slot}
                  className="flex flex-col rounded-xl bg-[#0d080c] border border-[#f472b6]/20 overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-[#090609] flex items-center justify-center overflow-hidden">
                    {preview ? (
                      <img
                        src={preview}
                        alt={title}
                        referrerPolicy="no-referrer"
                        onError={() => {
                          if (preview === DEFAULT_OPPONENT_PORTRAIT) setDefaultPreviewFailed(true);
                        }}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="text-[11px] text-[#89667b] px-4 text-center">
                        {fallbackNote}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#fdf2f8]">{title}</div>
                      <div className="text-[11px] text-[#c4a3b6] mt-0.5">{subtitle}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={(el) => {
                          inputRefs.current[slot] = el;
                        }}
                        type="file"
                        accept="image/gif,image/webp,image/png,image/jpeg"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          void handleFileChange(slot, file);
                        }}
                      />
                      <button
                        type="button"
                        disabled={busySlot === slot}
                        onClick={() => inputRefs.current[slot]?.click()}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#251420] border border-[#f472b6]/35 text-xs font-medium text-[#fbcfe8] hover:bg-[#361a2c] cursor-pointer whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{busySlot === slot ? 'Loading...' : current ? 'Replace' : 'Upload GIF'}</span>
                      </button>
                      {current && (
                        <button
                          type="button"
                          onClick={() => void onClearSlot(slot)}
                          aria-label={`Remove ${title}`}
                          className="p-2 rounded-lg border border-[#db2777]/40 text-[#f472b6] hover:bg-[#3a1728] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Balanced 6th card: Quick tips */}
            <div className="flex flex-col justify-between rounded-xl bg-[#10090e] border border-dashed border-[#f472b6]/25 p-4">
              <div>
                <div className="font-display text-sm font-semibold text-[#fbcfe8]">
                  Quick Swap Tip
                </div>
                <p className="text-xs text-[#c4a3b6] leading-relaxed mt-2">
                  Drag and drop any animated <span className="text-[#fdf2f8]">.gif</span>, <span className="text-[#fdf2f8]">.webp</span>, <span className="text-[#fdf2f8]">.png</span>, or <span className="text-[#fdf2f8]">.jpg</span> directly onto the bartender portrait during a duel to transform them instantly.
                </p>
              </div>
              <p className="text-[11px] text-[#9c788e] mt-4">
                Files stay 100% local in your browser (IndexedDB).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f472b6]/15">
            <button
              type="button"
              onClick={() => void onResetAllGifs()}
              className="text-xs text-[#f472b6] hover:text-[#ff99c8] cursor-pointer"
            >
              Restore default bartender art
            </button>
            <button
              type="button"
              onClick={() => {
                handleSaveIdentity();
                onClose();
              }}
              className="px-5 py-2 rounded-lg bg-[#f472b6] text-[#0d080c] text-sm font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
