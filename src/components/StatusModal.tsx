import type { DuelState, EndingDef, EndingSnapshot } from '../game/types';

interface PauseModalProps {
  open: boolean;
  onResume: () => void;
  onRestart: () => void;
  onNewGame: () => void;
  onTitle: () => void;
  onOpenGifStudio: () => void;
  onOpenSaveData: () => void;
}

export function PauseModal({
  open,
  onResume,
  onRestart,
  onNewGame,
  onTitle,
  onOpenGifStudio,
  onOpenSaveData,
}: PauseModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/82"
    >
      <div className="w-full max-w-sm rounded-xl bg-[#140b11] border border-[#f472b6]/45 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.7)] space-y-5">
        <h2 className="font-display text-2xl font-semibold text-[#fdf2f8]">Paused</h2>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
          >
            Resume Duel
          </button>
          <button
            type="button"
            onClick={onOpenSaveData}
            className="w-full py-2.5 rounded-lg bg-[#22121d] border border-[#f472b6]/35 text-[#fbcfe8] font-medium text-sm hover:bg-[#33192a] cursor-pointer"
          >
            Save / Load Data (.ref)
          </button>
          <button
            type="button"
            onClick={onOpenGifStudio}
            className="w-full py-2.5 rounded-lg bg-[#22121d] border border-[#f472b6]/35 text-[#fbcfe8] font-medium text-sm hover:bg-[#33192a] cursor-pointer"
          >
            Upload / Swap Character GIF
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-lg border border-[#f472b6]/25 text-[#ebd5e2] font-medium text-sm hover:bg-[#22121d] cursor-pointer"
          >
            Restart Round
          </button>
          <button
            type="button"
            onClick={onNewGame}
            className="w-full py-2.5 rounded-lg border border-[#db2777]/45 text-[#ff99c8] font-medium text-sm hover:bg-[#311423] cursor-pointer"
          >
            New Game
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2 text-xs text-[#c4a3b6] hover:text-[#fdf2f8] cursor-pointer"
          >
            Quit to Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmNewGameModalProps {
  open: boolean;
  playerLevel: number;
  coins: number;
  storyLevel: number;
  endingsCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmNewGameModal({
  open,
  playerLevel,
  coins,
  storyLevel,
  endingsCount,
  onConfirm,
  onCancel,
}: ConfirmNewGameModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-game-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/85"
    >
      <div className="w-full max-w-md rounded-xl bg-[#140b11] border border-[#f472b6]/50 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-5">
        <div>
          <h2 id="new-game-title" className="font-display text-2xl font-semibold text-[#fdf2f8]">
            Start a New Game?
          </h2>
          <p className="text-sm text-[#e5ccda] mt-2 leading-relaxed">
            Are you sure you want to start a new game and overwrite your current save data? Your current save will be stored in the Local Rollback Backup first.
          </p>
        </div>

        <div className="py-2.5 px-3 rounded-lg bg-[#0d080c] border border-[#f472b6]/20 text-[11px] sm:text-xs text-[#c4a3b6] font-mono-num whitespace-nowrap">
          Lv.{playerLevel} · {coins} coins · Story {storyLevel} · {endingsCount}/11 endings
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="py-2.5 px-4 rounded-lg bg-[#22121d] border border-[#f472b6]/35 text-[#fdf2f8] text-sm font-semibold hover:bg-[#33192a] cursor-pointer"
          >
            No
          </button>
          <button
            type="button"
            data-testid="confirm-new-game-yes"
            onClick={onConfirm}
            className="py-2.5 px-4 rounded-lg bg-[#f472b6] text-[#0d080c] text-sm font-semibold hover:bg-[#fbcfe8] cursor-pointer"
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
}

interface RoundEndModalProps {
  duel: DuelState;
  characterName: string;
  candlesLeft: number;
  onContinue: () => void;
  onRematch: () => void;
}

export function RoundEndModal({
  duel,
  characterName,
  candlesLeft,
  onContinue,
  onRematch,
}: RoundEndModalProps) {
  if (duel.phase !== 'round_end' || duel.outcome === 'none') return null;

  const isWin = duel.outcome === 'win' || duel.outcome === 'overkill';
  const isOverkill = duel.outcome === 'overkill';
  const isDraw = duel.outcome === 'draw';

  const heading = isOverkill
    ? 'Overkill Victory!'
    : isWin
      ? 'Round Won'
      : isDraw
        ? 'Deadlock Draw'
        : duel.outcome === 'self_pollution'
          ? 'Self-Pollution'
          : 'You Hit Your Limit';

  const subline = isOverkill
    ? `You pushed ${characterName} 10+ past her cap! Bonus coins awarded and her private room is unlocked.`
    : isWin
      ? `${characterName} tapped out first. Head back to the bar to spend coins on Souls.`
      : isDraw
        ? 'Both glasses tipped past the brink on the same turn. Pour again.'
        : duel.outcome === 'self_pollution'
          ? 'Cool Off pushed your Max Intoxication to 0 or below.'
          : candlesLeft > 0
            ? `One candle snuffed out (${candlesLeft} left). Catch your breath in the restroom.`
            : 'No candles remain. Perdition claims this tab.';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/82"
    >
      <div className="w-full max-w-md rounded-xl bg-[#140b11] border border-[#f472b6]/50 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-5">
        <div>
          <h2
            className={[
              'font-display text-3xl font-bold',
              isWin ? 'text-[#fbcfe8]' : isDraw ? 'text-[#f3e1ec]' : 'text-[#ff5ca8]',
            ].join(' ')}
          >
            {heading}
          </h2>
          <p className="text-sm text-[#e5ccda] mt-2 leading-relaxed">{subline}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#f472b6]/20 font-mono-num">
          <div>
            <div className="text-[11px] text-[#c4a3b6]">Coins</div>
            <div className="text-lg font-bold text-[#fbcfe8]">+{duel.coinsEarnedThisDuel}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#c4a3b6]">XP Gained</div>
            <div className="text-lg font-bold text-[#fdf2f8]">+{duel.xpEarnedThisDuel}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#c4a3b6]">Rival</div>
            <div className="text-lg font-bold text-[#ff99c8]">
              {duel.opponentIntox}/{duel.opponentMaxIntox}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {isDraw ? (
            <button
              type="button"
              data-start="true"
              onClick={onRematch}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
            >
              Restart Match
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onContinue}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
            >
              {isWin
                ? 'Explore the Bar'
                : duel.outcome === 'self_pollution'
                  ? 'See Ending'
                  : candlesLeft > 0
                    ? 'Wake in Restroom'
                    : 'See Ending'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface EndingModalProps {
  ending: EndingDef;
  snapshot: EndingSnapshot;
  onPlayAgain: () => void;
  onEnterEndless: () => void;
  onTitle: () => void;
}

export function EndingModal({
  ending,
  snapshot,
  onPlayAgain,
  onEnterEndless,
  onTitle,
}: EndingModalProps) {
  return (
    <main className="min-h-screen w-full flex items-center justify-center p-6 bg-[#090609]">
      <div className="w-full max-w-lg rounded-xl bg-[#140b11] border border-[#f472b6]/50 p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-6">
        <div>
          <div className="text-xs font-medium text-[#fbcfe8]">
            Ending {ending.number} of 11 · {ending.type}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#fdf2f8] mt-2">
            {ending.title}
          </h1>
          <p className="text-sm text-[#f1dce8] leading-relaxed mt-4 italic">
            “{ending.epilogue}”
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#f472b6]/20 font-mono-num">
          <div>
            <div className="text-[11px] text-[#c4a3b6]">Player Lv</div>
            <div className="text-xl font-bold text-[#fdf2f8]">{snapshot.playerLevel}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#c4a3b6]">Endings</div>
            <div className="text-xl font-bold text-[#fbcfe8]">{snapshot.endingsUnlocked}/11</div>
          </div>
          <div>
            <div className="text-[11px] text-[#c4a3b6]">Souls</div>
            <div className="text-xl font-bold text-[#fdf2f8]">{snapshot.soulsCollected}/54</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 py-2.5 px-5 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
          >
            Play Again
          </button>
          {ending.id === 'paradise_lost' && (
            <button
              type="button"
              onClick={onEnterEndless}
              className="flex-1 py-2.5 px-5 rounded-lg bg-[#281522] border border-[#f472b6]/45 text-[#fbcfe8] font-semibold text-sm hover:bg-[#3a1c30] cursor-pointer"
            >
              99 Showdowns
            </button>
          )}
          <button
            type="button"
            onClick={onTitle}
            className="py-2.5 px-4 rounded-lg border border-[#f472b6]/25 text-[#ebd5e2] text-sm hover:bg-[#22121d] cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </main>
  );
}
