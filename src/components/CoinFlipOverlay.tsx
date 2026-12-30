import { useEffect, useState } from 'react';

interface CoinFlipOverlayProps {
  open: boolean;
  cardLevel: 1 | 2 | 3 | 4;
  onResolve: (result: 'water' | 'hellspirytus') => void;
}

const FLIP_INTERVALS: Record<1 | 2 | 3 | 4, number> = {
  1: 110, // Full spin speed
  2: 220, // 50% speed
  3: 440, // 25% speed
  4: 900, // 10% speed
};

export function CoinFlipOverlay({ open, cardLevel, onResolve }: CoinFlipOverlayProps) {
  const [showing, setShowing] = useState<'water' | 'hellspirytus'>('water');

  useEffect(() => {
    if (!open) return;
    const ms = FLIP_INTERVALS[cardLevel];
    const timer = window.setInterval(() => {
      setShowing((prev) => (prev === 'water' ? 'hellspirytus' : 'water'));
    }, ms);
    return () => window.clearInterval(timer);
  }, [open, cardLevel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Heaven or Hell Coin Flip"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/80"
    >
      <div className="w-full max-w-sm rounded-xl bg-[#150c12] border border-[#f472b6]/50 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <h3 className="font-display text-2xl font-semibold text-[#fdf2f8]">
          Heaven or Hell
        </h3>
        <p className="text-xs text-[#c4a3b6] mt-1">
          Lv.{cardLevel} spin speed · Stop the coin to transform the glass.
        </p>

        <div className="my-7 flex items-center justify-center">
          <div
            className={[
              'w-32 h-32 rounded-full flex flex-col items-center justify-center border-2 transition-colors duration-75 shadow-[0_12px_32px_rgba(0,0,0,0.5)]',
              showing === 'water'
                ? 'bg-[#1c3540] border-[#89d1e3] text-[#c7eef7]'
                : 'bg-[#3f1428] border-[#ff5ca8] text-[#ffd1ca]',
            ].join(' ')}
          >
            <span className="font-display text-lg font-bold">
              {showing === 'water' ? 'Heaven' : 'Hell'}
            </span>
            <span className="font-mono-num text-sm mt-1">
              {showing === 'water' ? 'Water -3' : 'Spirytus +9'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onResolve(showing)}
          className="w-full py-2.5 px-5 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] transition-colors cursor-pointer"
        >
          Stop Coin ({showing === 'water' ? 'Water -3' : 'Hellspirytus +9'})
        </button>
      </div>
    </div>
  );
}
