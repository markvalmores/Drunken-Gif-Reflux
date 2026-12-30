interface CandlePipsProps {
  current: number;
  maxUnlocked: number;
}

export function CandlePips({ current, maxUnlocked }: CandlePipsProps) {
  const slots = Math.max(3, maxUnlocked);
  return (
    <div className="flex items-center gap-1.5" aria-label={`${current} of ${maxUnlocked} candles lit`}>
      {Array.from({ length: slots }).map((_, idx) => {
        const unlocked = idx < maxUnlocked;
        const lit = idx < current;
        return (
          <svg
            key={idx}
            viewBox="0 0 24 28"
            className="w-5 h-6"
            aria-hidden="true"
          >
            {lit && (
              <path
                className="animate-candle"
                d="M12 1 C15 6 16 8.5 12 12 C8 8.5 9 6 12 1 Z"
                fill="#ff4d94"
              />
            )}
            {lit && (
              <path
                d="M12 5 C13.5 7.5 13.8 9.2 12 11 C10.2 9.2 10.5 7.5 12 5 Z"
                fill="#fce7f3"
              />
            )}
            <rect
              x="8"
              y="13"
              width="8"
              height="12"
              rx="1.5"
              fill={lit ? '#fce7f3' : unlocked ? '#422738' : '#22121d'}
              stroke={unlocked ? '#f472b6' : '#4d2f42'}
              strokeOpacity={lit ? 0.85 : 0.4}
              strokeWidth="1.2"
            />
            <line x1="12" y1="11" x2="12" y2="13" stroke={lit ? '#fdf2f8' : '#6e4b60'} strokeWidth="1.5" />
          </svg>
        );
      })}
    </div>
  );
}
