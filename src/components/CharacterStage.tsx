import { useState, type DragEvent } from 'react';
import { Upload, RefreshCw } from 'lucide-react';
import { DEFAULT_OPPONENT_PORTRAIT, FALLBACK_OPPONENT_PORTRAIT, RULES } from '../game/data';
import type { CharacterMood, GifAssetMap, RuleId } from '../game/types';

interface CharacterStageProps {
  characterName: string;
  characterTagline: string;
  mood: CharacterMood;
  moodShakeKey: number;
  opponentIntox: number;
  opponentMaxIntox: number;
  opponentGhostIntox: number;
  glassesTowardRule: number;
  activeRules: RuleId[];
  dialogue: string;
  storyLabel: string;
  gifAssets: GifAssetMap;
  onOpenGifStudio: () => void;
  onQuickDropFile: (file: File) => void;
  onRerollRule: (index: number) => void;
  getRuleCost: (ruleId: RuleId) => number;
  coins: number;
}

const MOOD_LABELS: Record<CharacterMood, string> = {
  idle: 'Composed',
  tipsy: 'Tipsy',
  drunk: 'Swaying',
  smug: 'Scheming',
  ko: 'Knocked Out',
  victory: 'Triumphant',
};

export function CharacterStage({
  characterName,
  characterTagline,
  mood,
  moodShakeKey,
  opponentIntox,
  opponentMaxIntox,
  opponentGhostIntox,
  glassesTowardRule,
  activeRules,
  dialogue,
  storyLabel,
  gifAssets,
  onOpenGifStudio,
  onQuickDropFile,
  onRerollRule,
  getRuleCost,
  coins,
}: CharacterStageProps) {
  const [dragActive, setDragActive] = useState(false);
  const [defaultGifFailed, setDefaultGifFailed] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Pick best custom GIF for the current mood, falling back gracefully to default Tenor GIF, then local art
  const fallbackDefault = defaultGifFailed ? FALLBACK_OPPONENT_PORTRAIT : DEFAULT_OPPONENT_PORTRAIT;
  const moodSrc =
    (mood === 'tipsy' && gifAssets.tipsy) ||
    ((mood === 'drunk' || mood === 'ko') && gifAssets.drunk) ||
    ((mood === 'smug' || mood === 'victory') && gifAssets.smug) ||
    gifAssets.idle ||
    fallbackDefault;

  const isCustomGif = moodSrc !== DEFAULT_OPPONENT_PORTRAIT && moodSrc !== FALLBACK_OPPONENT_PORTRAIT;

  const intoxPct = Math.min(100, Math.max(0, (opponentIntox / Math.max(1, opponentMaxIntox)) * 100));
  const ghostPct = Math.min(100, Math.max(intoxPct, (opponentGhostIntox / Math.max(1, opponentMaxIntox)) * 100));
  const overkillAt = opponentMaxIntox + 10;

  const moodMotionClass =
    mood === 'drunk' || mood === 'ko'
      ? 'animate-mood-drunk'
      : mood === 'tipsy'
        ? 'animate-mood-tipsy'
        : mood === 'smug' || mood === 'victory'
          ? 'animate-mood-smug'
          : '';

  const moodFilterClass =
    mood === 'ko'
      ? 'saturate-75 contrast-105 brightness-90 rotate-2'
      : mood === 'drunk'
        ? 'saturate-125 brightness-105'
        : mood === 'tipsy'
          ? 'saturate-110'
          : '';

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setImgError(false);
      onQuickDropFile(file);
    }
  }

  return (
    <section
      aria-label={`${characterName} stage`}
      className="flex flex-col lg:flex-row items-stretch gap-4 w-full"
    >
      {/* Portrait / Custom GIF frame */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={[
          'relative shrink-0 w-full lg:w-[205px] xl:w-[218px] aspect-[4/3] lg:aspect-[3/4] max-h-[210px] lg:max-h-[246px] rounded-xl overflow-hidden bg-[#140b11] transition-all duration-200',
          dragActive
            ? 'ring-2 ring-[#ff4d94] shadow-[0_0_0_4px_rgba(255,77,148,0.22)]'
            : 'border border-[#f472b6]/35 shadow-[0_12px_28px_rgba(0,0,0,0.55)]',
        ].join(' ')}
      >
        <div
          key={`${mood}-${moodShakeKey}`}
          className={['w-full h-full animate-mood-shake', moodMotionClass].join(' ')}
        >
          {!imgError ? (
            <img
              src={moodSrc}
              alt={`${characterName} portrait (${MOOD_LABELS[mood]})`}
              referrerPolicy="no-referrer"
              onError={() => {
                if (moodSrc === DEFAULT_OPPONENT_PORTRAIT && !defaultGifFailed) {
                  setDefaultGifFailed(true);
                } else {
                  setImgError(true);
                }
              }}
              className={['w-full h-full object-cover object-top transition-all duration-300', moodFilterClass].join(' ')}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#2a1322] to-[#0d080c] text-[#c4a3b6] p-6 text-center">
              <span className="font-display text-lg text-[#fbcfe8]">{characterName}</span>
              <span className="text-xs mt-1">Drop a GIF here to replace portrait</span>
            </div>
          )}
        </div>

        {/* Measured scrim for bottom name & Upload GIF affordance */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090609]/95 via-[#090609]/55 to-transparent" />

        {/* Flush tint overlay as opponent gets drunk */}
        {mood === 'drunk' && (
          <div className="pointer-events-none absolute inset-0 bg-[#db2777]/12 mix-blend-screen" />
        )}

        {/* Quick drop banner */}
        {dragActive && (
          <div className="absolute inset-0 bg-[#090609]/80 flex items-center justify-center text-center p-4">
            <span className="font-display text-base text-[#fbcfe8]">Drop GIF to become {characterName}</span>
          </div>
        )}

        {/* Bottom overlay inside portrait frame */}
        <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-2 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="font-display text-xs font-semibold text-[#fdf2f8] truncate">
              {characterName}
            </div>
            <div className="text-[10px] text-[#c4a3b6] truncate">
              {MOOD_LABELS[mood]} · {isCustomGif ? 'Custom GIF' : 'Default Art'}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenGifStudio}
            aria-label="Upload or customize character GIF"
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#160d13]/95 border border-[#f472b6]/45 text-[10px] font-medium text-[#fbcfe8] hover:bg-[#281522] hover:border-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3 h-3" aria-hidden="true" />
            <span>GIF</span>
          </button>
        </div>
      </div>

      {/* Opponent stats, dialogue, and active rules */}
      <div className="flex-1 flex flex-col justify-between gap-3 bg-[#140b11] border border-[#f472b6]/20 rounded-xl p-4 min-w-0">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div>
              <h2 className="font-display text-2xl sm:text-[26px] font-semibold text-[#fdf2f8] leading-tight">
                {characterName}
              </h2>
              <p className="text-xs text-[#c4a3b6] mt-0.5">
                {characterTagline} · {storyLabel}
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono-num text-3xl font-bold leading-none text-[#fbcfe8]">
                {opponentIntox}
                <span className="text-base font-medium text-[#c4a3b6]"> / {opponentMaxIntox}</span>
              </div>
              <div className="text-[11px] text-[#c4a3b6] mt-1">
                Overkill at <span className="font-mono-num text-[#ff4d94]">{overkillAt}</span>
              </div>
            </div>
          </div>

          {/* Intoxication bar with trailing ghost drain */}
          <div className="mt-3.5 relative h-3 rounded-full bg-[#090609] overflow-hidden border border-[#f472b6]/20">
            <div
              className="absolute inset-y-0 left-0 bg-[#fbcfe8]/35 transition-all duration-500"
              style={{ width: `${ghostPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 transition-all duration-200 rounded-full"
              style={{
                width: `${intoxPct}%`,
                background:
                  intoxPct >= 80
                    ? 'linear-gradient(90deg, #be185d 0%, #ff5ca8 100%)'
                    : 'linear-gradient(90deg, #9d174d 0%, #f472b6 100%)',
              }}
            />
          </div>

          {/* Rule trigger counter */}
          <div className="mt-2 flex items-center justify-between text-xs text-[#c4a3b6]">
            <span>
              Next rule shift in{' '}
              <span className="font-mono-num text-[#fdf2f8] font-semibold">
                {Math.max(0, 3 - glassesTowardRule)}
              </span>{' '}
              {3 - glassesTowardRule === 1 ? 'glass' : 'glasses'}
            </span>
            <span className="font-mono-num">
              {Math.min(3, glassesTowardRule)}/3 poured
            </span>
          </div>
        </div>

        {/* Character dialogue */}
        <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[#fdf2f8] bg-[#0d080c] border border-[#f472b6]/15 rounded-lg px-4 py-3 italic">
          “{dialogue}”
        </blockquote>

        {/* Active Femme's Deception Rules */}
        <div>
          <div className="text-[11px] font-medium text-[#c4a3b6] mb-2">
            Active house rules
          </div>
          {activeRules.length === 0 ? (
            <p className="text-xs text-[#9c788e]">
              Standard house pour. A demonic rule triggers every 3 glasses {characterName} drinks.
            </p>
          ) : (
            <div className="space-y-2">
              {activeRules.map((ruleId, idx) => {
                const rule = RULES[ruleId];
                const cost = getRuleCost(ruleId);
                return (
                  <div
                    key={`${ruleId}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#20111b] border border-[#db2777]/35"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#ff99c8] truncate">
                        {rule.name}
                      </div>
                      <div className="text-[11px] text-[#dfc3d3] truncate">
                        {rule.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRerollRule(idx)}
                      disabled={coins < cost}
                      aria-label={`Change rule ${rule.name} for ${cost} coins`}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#f472b6]/40 text-[11px] font-medium text-[#fbcfe8] hover:bg-[#33192a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                      <span>{cost}g</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
