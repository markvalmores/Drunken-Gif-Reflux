import { useEffect, useState } from 'react';
import {
  TITLE_BAR_BACKDROP,
  FALLBACK_TITLE_BACKDROP,
  DEFAULT_OPPONENT_PORTRAIT,
  FALLBACK_OPPONENT_PORTRAIT,
} from '../game/data';
import type { GifAssetMap } from '../game/types';

interface TitleScreenProps {
  onStart: () => void;
  onNewGame: () => void;
  onOpenGifStudio: () => void;
  onOpenArchive: () => void;
  onOpenSaveData: () => void;
  characterName: string;
  gifAssets: GifAssetMap;
  hasProgress: boolean;
  playerLevel: number;
  coins: number;
  endingsCount: number;
}

export function TitleScreen({
  onStart,
  onNewGame,
  onOpenGifStudio,
  onOpenArchive,
  onOpenSaveData,
  characterName,
  gifAssets,
  hasProgress,
  playerLevel,
  coins,
  endingsCount,
}: TitleScreenProps) {
  const [bgFailed, setBgFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  const previewSrc =
    gifAssets.idle || (portraitFailed ? FALLBACK_OPPONENT_PORTRAIT : DEFAULT_OPPONENT_PORTRAIT);
  const backdropSrc = bgFailed ? FALLBACK_TITLE_BACKDROP : TITLE_BAR_BACKDROP;

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#090609]">
      {/* Main Menu Wallpaper */}
      <img
        src={backdropSrc}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        onError={() => setBgFailed(true)}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-85"
      />
      {/* Left-third negative space scrim for crisp readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090609]/95 via-[#090609]/78 to-[#090609]/25" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090609]/95 via-transparent to-[#090609]/45" />

      {/* Center hero lockup anchored cleanly over calm negative space */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-14 max-w-[1440px] w-full mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
          <div className="max-w-xl">
            {/* Bespoke inline SVG Title Lockup */}
            <div className="mb-6">
              <svg
                viewBox="0 0 460 132"
                className="w-full max-w-[430px] h-auto"
                role="img"
                aria-label="Drunken Gif Reflux"
              >
                {/* Ornate brass divider & coupe emblem */}
                <line x1="2" y1="16" x2="152" y2="16" stroke="#f472b6" strokeOpacity="0.6" strokeWidth="1" />
                <path
                  d="M168 9 L188 9 Q188 21 178 22 Q168 21 168 9 Z M178 22 L178 30 M172 30 L184 30"
                  fill="none"
                  stroke="#fbcfe8"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line x1="204" y1="16" x2="356" y2="16" stroke="#f472b6" strokeOpacity="0.6" strokeWidth="1" />

                <text
                  x="0"
                  y="74"
                  fill="#fdf2f8"
                  fontFamily="Cinzel, Georgia, serif"
                  fontSize="50"
                  fontWeight="700"
                  letterSpacing="2"
                >
                  Drunken
                </text>
                <text
                  x="2"
                  y="118"
                  fill="#f472b6"
                  fontFamily="Cinzel, Georgia, serif"
                  fontSize="44"
                  fontWeight="600"
                  letterSpacing="3"
                >
                  Gif Reflux
                </text>
              </svg>
            </div>

            <p className="text-base text-[#ebd5e2] max-w-md leading-relaxed mb-8">
              Russian-roulette drinking and card dueling in a bar in Hell. Upload your own animated GIF to become your rival and push them past their limit before you hit yours.
            </p>

            {/* Primary CTA group */}
            <div className="flex flex-wrap items-center gap-3">
              {hasProgress ? (
                <>
                  <button
                    type="button"
                    data-start="true"
                    onClick={onStart}
                    className="px-7 py-3 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] transition-colors shadow-[0_8px_24px_rgba(244,114,182,0.28)] cursor-pointer whitespace-nowrap"
                  >
                    Continue Duel
                  </button>
                  <button
                    type="button"
                    onClick={onNewGame}
                    className="px-5 py-3 rounded-lg bg-[#20111b]/90 border border-[#db2777]/55 text-[#ff99c8] font-semibold text-sm hover:bg-[#311423] hover:border-[#f472b6] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    New Game
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={onNewGame}
                  className="px-7 py-3 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] transition-colors shadow-[0_8px_24px_rgba(244,114,182,0.28)] cursor-pointer whitespace-nowrap"
                >
                  New Game
                </button>
              )}
              <button
                type="button"
                onClick={onOpenGifStudio}
                className="px-5 py-3 rounded-lg bg-[#20111b]/90 border border-[#f472b6]/45 text-[#fdf2f8] font-medium text-sm hover:bg-[#33192a] hover:border-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
              >
                Upload Character GIF
              </button>
              <button
                type="button"
                onClick={onOpenArchive}
                className="px-5 py-3 rounded-lg border border-[#f472b6]/25 text-[#ebd5e2] font-medium text-sm hover:text-[#fdf2f8] hover:border-[#f472b6]/55 transition-colors cursor-pointer whitespace-nowrap"
              >
                Archive
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#c4a3b6]">
              <button
                type="button"
                onClick={onOpenSaveData}
                className="underline underline-offset-4 decoration-[#f472b6]/40 hover:text-[#fbcfe8] hover:decoration-[#f472b6] transition-colors cursor-pointer"
              >
                Save / Load &amp; .ref Backup
              </button>
              {hasProgress && (
                <span className="font-mono-num">
                  Lv.{playerLevel} · {coins} coins · {endingsCount}/11 endings
                </span>
              )}
            </div>
          </div>

          {/* Subtle character card preview showing active custom GIF or default demoness */}
          <button
            type="button"
            onClick={onOpenGifStudio}
            aria-label={`Customize character portrait for ${characterName}`}
            className="hidden lg:flex flex-col w-[228px] rounded-xl overflow-hidden bg-[#140b11]/90 border border-[#f472b6]/35 shadow-[0_18px_40px_rgba(0,0,0,0.6)] hover:border-[#fbcfe8] hover:-translate-y-1 transition-all duration-200 cursor-pointer text-left shrink-0"
          >
            <div className="aspect-[3/4] w-full overflow-hidden bg-[#090609]">
              <img
                src={previewSrc}
                alt={characterName}
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="px-3.5 py-3">
              <div className="font-display text-sm font-semibold text-[#fdf2f8] truncate">
                {characterName}
              </div>
              <div className="text-[11px] text-[#c4a3b6] mt-0.5">
                {gifAssets.idle ? 'Custom GIF active' : 'Click to swap with any GIF'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Clean flat bottom control hint */}
      <footer className="relative z-10 px-6 sm:px-12 lg:px-20 pb-6 max-w-[1440px] w-full mx-auto">
        <p className="text-xs text-[#c4a3b6] tracking-wide">
          Enter Start <span className="mx-2 text-[#f472b6]/50">·</span> M Mute <span className="mx-2 text-[#f472b6]/50">·</span> P Pause <span className="mx-2 text-[#f472b6]/50">·</span> Drop any GIF on the portrait during play
        </p>
      </footer>
    </main>
  );
}
