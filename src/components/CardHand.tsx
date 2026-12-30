import { CARDS } from '../game/data';
import { canPlayCard, getActiveCardLevel, getCardRequiredIntox } from '../game/rules';
import type { CardInstance, DuelState, PersistentSave } from '../game/types';

interface CardHandProps {
  duel: DuelState;
  save: PersistentSave;
  maxHandSize: number;
  onPlayCard: (card: CardInstance) => void;
  onDiscardCard: (card: CardInstance) => void;
  onProceedToGlasses: () => void;
  onCancelTarget: () => void;
}

export function CardHand({
  duel,
  save,
  maxHandSize,
  onPlayCard,
  onDiscardCard,
  onProceedToGlasses,
  onCancelTarget,
}: CardHandProps) {
  const isDiscard = duel.phase === 'discard';
  const isCardPlay = duel.phase === 'card_play';
  const isTargeting = duel.phase === 'targeting';
  const pendingCard = duel.pendingCardUid
    ? duel.hand.find((c) => c.uid === duel.pendingCardUid)
    : null;

  const nonStatusCount = duel.hand.filter((c) => CARDS[c.cardId].category !== 'status').length;

  return (
    <section aria-label="Drunken Deception hand" className="w-full bg-[#140b11] border border-[#f472b6]/25 rounded-xl px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#fdf2f8]">
            {isDiscard
              ? `Discard ${duel.pendingDiscardsNeeded} card${duel.pendingDiscardsNeeded === 1 ? '' : 's'} for coins`
              : isTargeting && pendingCard
                ? `Choose a glass for ${CARDS[pendingCard.cardId].name}`
                : 'Drunken Deception Hand'}
          </h3>
          <p className="text-[11px] text-[#c4a3b6]">
            {isDiscard
              ? 'Exceeding hand limit — each discard grants coins.'
              : isTargeting
                ? 'Click one of the glasses on the bar counter above.'
                : `Hand ${nonStatusCount}/${maxHandSize} · Play scouting/buff cards before "Ends phase" cards.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isTargeting && (
            <button
              type="button"
              onClick={onCancelTarget}
              className="px-3.5 py-1.5 rounded-lg border border-[#f472b6]/40 text-xs font-medium text-[#fbcfe8] hover:bg-[#281522] cursor-pointer whitespace-nowrap"
            >
              Cancel Target
            </button>
          )}
          {isCardPlay && (
            <button
              type="button"
              onClick={onProceedToGlasses}
              className="px-4 py-1.5 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
            >
              Pick a Glass
            </button>
          )}
        </div>
      </div>

      {duel.hand.length === 0 ? (
        <div className="py-5 text-center text-xs text-[#9c788e] border border-dashed border-[#f472b6]/20 rounded-lg">
          Your hand is empty. Drink a glass to draw its corresponding card.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {duel.hand.map((card) => {
            const def = CARDS[card.cardId];
            const isStatus = def.category === 'status';
            const check = canPlayCard(card, duel, save);
            const displayLevel = isStatus ? card.level : getActiveCardLevel(save, duel, card.cardId);
            const req = isStatus ? 0 : getCardRequiredIntox(save, duel, card.cardId, displayLevel);
            const desc = def.levelDescriptions[displayLevel - 1];

            const canClick = isDiscard ? !isStatus : isCardPlay && check.ok;
            const isPending = duel.pendingCardUid === card.uid;

            return (
              <button
                key={card.uid}
                type="button"
                disabled={!canClick}
                onClick={() => (isDiscard ? onDiscardCard(card) : onPlayCard(card))}
                className={[
                  'text-left flex flex-col justify-between p-3 rounded-lg border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbcfe8] min-h-[96px]',
                  isPending
                    ? 'bg-[#361a2c] border-[#ff4d94]'
                    : isStatus
                      ? card.cardId === 'demons_liver'
                        ? 'bg-[#17231e] border-[#6ca166]/45 cursor-default'
                        : 'bg-[#2b1220] border-[#db2777]/55 cursor-default'
                      : isDiscard
                        ? 'bg-[#23121e] border-[#ff4d94]/60 hover:bg-[#361a2c] cursor-pointer'
                        : canClick
                          ? 'bg-[#20111b] border-[#f472b6]/45 hover:border-[#fbcfe8] hover:-translate-y-0.5 cursor-pointer'
                          : 'bg-[#10090e] border-[#f472b6]/15 opacity-55 cursor-not-allowed',
                ].join(' ')}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#fdf2f8] truncate">
                      {def.name}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-[#fbcfe8] shrink-0">
                      Lv.{displayLevel}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#c4a3b6] mt-0.5">
                    {isStatus
                      ? `${card.turnsRemaining ?? 2} turns left`
                      : `Req ${req} Intox${check.tax > 0 ? ` · ${check.tax}g tax` : ''}`}
                  </div>
                  <p className="text-xs text-[#f3e1ec] leading-snug mt-2">
                    {desc}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#f472b6]/15 flex items-center justify-between text-[11px]">
                  <span className="text-[#c4a3b6]">{def.shortTag}</span>
                  <span
                    className={[
                      'font-semibold',
                      isDiscard && !isStatus
                        ? 'text-[#ff4d94]'
                        : canClick
                          ? 'text-[#fbcfe8]'
                          : 'text-[#89667b]',
                    ].join(' ')}
                  >
                    {isStatus
                      ? 'Passive'
                      : isDiscard
                        ? 'Discard'
                        : canClick
                          ? 'Play'
                          : isCardPlay
                            ? 'Locked'
                            : 'Wait'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
