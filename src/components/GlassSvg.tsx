import { DRINKS } from '../game/data';
import { getEffectiveGlassAbv } from '../game/rules';
import type { GlassState, RuleId } from '../game/types';

interface GlassSvgProps {
  glass: GlassState;
  activeRules: RuleId[];
  shuffling: boolean;
  selectable: boolean;
  targetingMode: boolean;
  onClick: () => void;
  index: number;
}

export function GlassSvg({
  glass,
  activeRules,
  shuffling,
  selectable,
  targetingMode,
  onClick,
  index,
}: GlassSvgProps) {
  const drink = DRINKS[glass.drinkId];
  const effectiveAbv = getEffectiveGlassAbv(glass, activeRules);
  const isHidden = !glass.revealed && !glass.smashed && glass.takenBy === 'none';
  const isHeavy = effectiveAbv >= 8;
  const isWater = effectiveAbv < 0;

  const liquidColor = isHidden ? '#261521' : drink.liquidColor;
  const rimColor = isHidden ? '#8c5776' : drink.rimColor;
  const labelText = glass.smashed
    ? 'Smashed'
    : glass.takenBy === 'player'
      ? 'You drank'
      : glass.takenBy === 'opponent'
        ? 'Rival drank'
        : isHidden
          ? `Glass ${index + 1}`
          : drink.name;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!selectable || glass.smashed || glass.takenBy !== 'none'}
      aria-label={
        isHidden
          ? `Pick hidden glass ${index + 1}`
          : `${drink.name}, ${effectiveAbv > 0 ? `+${effectiveAbv}` : effectiveAbv} ABV`
      }
      data-testid={`glass-${index}`}
      style={{
        animationDelay: shuffling ? `${index * 65}ms` : '0ms',
      }}
      className={[
        'group relative flex flex-col items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbcfe8] min-w-[126px] sm:min-w-[152px]',
        shuffling ? 'animate-glass-shuffle' : '',
        glass.smashed
          ? 'opacity-45 bg-[#120a10]/60 border border-[#db2777]/30 cursor-not-allowed'
          : glass.takenBy !== 'none'
            ? 'opacity-50 bg-[#120a10]/60 border border-[#f472b6]/15 cursor-default'
            : selectable
              ? targetingMode
                ? 'bg-[#281421] border border-[#ff4d94]/75 hover:border-[#fbcfe8] hover:-translate-y-1.5 cursor-pointer shadow-[0_12px_28px_rgba(0,0,0,0.45)]'
                : 'bg-[#20111b] border border-[#f472b6]/40 hover:border-[#fbcfe8] hover:-translate-y-1.5 cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.4)]'
              : 'bg-[#180d15] border border-[#f472b6]/20 cursor-default',
      ].join(' ')}
    >
      {/* Top ABV readout or hidden indicator */}
      <div className="flex items-baseline justify-center gap-1.5 h-7">
        {glass.smashed ? (
          <span className="font-mono-num text-sm font-semibold text-[#f472b6]">Broken</span>
        ) : isHidden ? (
          <span className="font-mono-num text-sm font-semibold text-[#c4a3b6] tracking-wide">
            Hidden
          </span>
        ) : (
          <>
            <span
              className={[
                'font-mono-num text-2xl font-bold leading-none',
                isWater
                  ? 'text-[#89d1e3]'
                  : isHeavy
                    ? 'text-[#ff5ca8]'
                    : 'text-[#fbcfe8]',
              ].join(' ')}
            >
              {effectiveAbv > 0 ? `+${effectiveAbv}` : effectiveAbv}
            </span>
            <span className="text-[11px] font-medium text-[#c4a3b6]">ABV</span>
            {glass.multiplier > 1 && (
              <span className="font-mono-num text-xs font-bold text-[#ff4d94] ml-1">
                ×{glass.multiplier}
              </span>
            )}
          </>
        )}
      </div>

      {/* Handcrafted SVG cocktail / shot glass */}
      <div className="relative my-1.5 flex items-center justify-center w-20 h-20 sm:w-22 sm:h-24">
        {glass.smashed ? (
          <svg viewBox="0 0 96 112" className="w-full h-full" aria-hidden="true">
            <path
              d="M28 96 L40 82 L34 66 L52 72 L62 58 L68 96 Z"
              fill="#3a1c2e"
              stroke="#db2777"
              strokeWidth="1.5"
            />
            <path
              d="M20 92 L28 74 L32 88 Z M72 86 L80 68 L84 90 Z"
              fill="#6e2e4f"
              stroke="#fbcfe8"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            <line x1="22" y1="98" x2="76" y2="98" stroke="#f472b6" strokeOpacity="0.35" strokeWidth="2" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 96 112"
            className="w-full h-full drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`liq-${glass.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={rimColor} stopOpacity="0.92" />
                <stop offset="35%" stopColor={liquidColor} stopOpacity="0.95" />
                <stop offset="100%" stopColor="#090609" stopOpacity="0.88" />
              </linearGradient>
            </defs>

            {drink.glassShape === 'coupe' && (
              <>
                <path
                  d="M16 28 Q16 62 48 64 Q80 62 80 28 Z"
                  fill={`url(#liq-${glass.id})`}
                  stroke="#f9a8d4"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
                <ellipse cx="48" cy="28" rx="32" ry="6" fill={rimColor} fillOpacity="0.35" stroke="#fbcfe8" strokeOpacity="0.7" strokeWidth="1.5" />
                <line x1="48" y1="64" x2="48" y2="95" stroke="#f9a8d4" strokeOpacity="0.7" strokeWidth="3.5" />
                <ellipse cx="48" cy="96" rx="20" ry="4.5" fill="#321929" stroke="#f9a8d4" strokeOpacity="0.6" strokeWidth="1.5" />
              </>
            )}

            {drink.glassShape === 'shot' && (
              <>
                <polygon
                  points="26,34 70,34 62,96 34,96"
                  fill="#1a0e16"
                  stroke="#f9a8d4"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
                <polygon
                  points="28,48 68,48 61,93 35,93"
                  fill={`url(#liq-${glass.id})`}
                />
                <ellipse cx="48" cy="48" rx="19" ry="4" fill={rimColor} fillOpacity="0.55" />
              </>
            )}

            {drink.glassShape === 'tumbler' && (
              <>
                <polygon
                  points="20,28 76,28 70,96 26,96"
                  fill="#180d15"
                  stroke="#f9a8d4"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
                <polygon
                  points="22,42 74,42 69,92 27,92"
                  fill={`url(#liq-${glass.id})`}
                />
                <ellipse cx="48" cy="42" rx="25" ry="4.5" fill={rimColor} fillOpacity="0.5" />
                {!isHidden && (
                  <rect x="36" y="50" width="16" height="14" rx="2" transform="rotate(-12 44 57)" fill="#ffffff" fillOpacity="0.2" stroke="#ffffff" strokeOpacity="0.28" />
                )}
              </>
            )}

            {drink.glassShape === 'flute' && (
              <>
                <path
                  d="M32 18 L64 18 L58 64 Q48 70 38 64 Z"
                  fill="#180d15"
                  stroke="#f9a8d4"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
                <path
                  d="M34 30 L62 30 L57 63 Q48 68 39 63 Z"
                  fill={`url(#liq-${glass.id})`}
                />
                <line x1="48" y1="67" x2="48" y2="95" stroke="#f9a8d4" strokeOpacity="0.7" strokeWidth="3" />
                <ellipse cx="48" cy="96" rx="18" ry="4" fill="#321929" stroke="#f9a8d4" strokeOpacity="0.6" strokeWidth="1.5" />
              </>
            )}

            {drink.glassShape === 'goblet' && (
              <>
                <path
                  d="M22 24 L74 24 Q74 68 48 68 Q22 68 22 24 Z"
                  fill="#180d15"
                  stroke="#f9a8d4"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
                <path
                  d="M25 40 L71 40 Q70 66 48 66 Q26 66 25 40 Z"
                  fill={`url(#liq-${glass.id})`}
                />
                <line x1="48" y1="68" x2="48" y2="94" stroke="#f9a8d4" strokeOpacity="0.7" strokeWidth="4" />
                <ellipse cx="48" cy="95" rx="21" ry="4.5" fill="#321929" stroke="#f9a8d4" strokeOpacity="0.6" strokeWidth="1.5" />
              </>
            )}

            {/* Specular glass reflection */}
            <path d="M29 33 L32 62" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2.2" strokeLinecap="round" />

            {/* Hidden question mark cloak */}
            {isHidden && (
              <>
                <circle cx="48" cy="54" r="16" fill="#10090e" fillOpacity="0.9" stroke="#f472b6" strokeOpacity="0.65" strokeWidth="1.5" />
                <text
                  x="48"
                  y="61"
                  textAnchor="middle"
                  fill="#fbcfe8"
                  fontSize="22"
                  fontFamily="Cinzel, Georgia, serif"
                  fontWeight="700"
                >
                  ?
                </text>
              </>
            )}
          </svg>
        )}
      </div>

      {/* Drink name & subtle card clue */}
      <div className="text-center w-full">
        <div className="font-display text-sm font-semibold text-[#fdf2f8] truncate">
          {labelText}
        </div>
        <div className="text-[11px] text-[#c4a3b6] mt-0.5 truncate">
          {isHidden
            ? 'Click to choose'
            : glass.smashed
              ? 'Removed'
              : glass.takenBy !== 'none'
                ? drink.name
                : drink.shortNote}
        </div>
      </div>

      {/* Subtle corner selection cue */}
      {selectable && !glass.smashed && glass.takenBy === 'none' && targetingMode && (
        <span className="absolute -top-2.5 px-2 py-0.5 rounded bg-[#ff4d94] text-[#0d080c] text-[10px] font-bold tracking-wide">
          Select Target
        </span>
      )}
    </button>
  );
}
