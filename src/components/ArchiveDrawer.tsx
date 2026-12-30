import { useState } from 'react';
import { X } from 'lucide-react';
import { ALL_SOULS, DRINK_LIST, ENDING_LIST, RULE_LIST } from '../game/data';
import { getPlayerLevel } from '../game/rules';
import type { PersistentSave } from '../game/types';

interface ArchiveDrawerProps {
  open: boolean;
  onClose: () => void;
  save: PersistentSave;
  onResetSave: () => void;
}

type ArchiveTab = 'endings' | 'drinks' | 'rules' | 'souls';

export function ArchiveDrawer({ open, onClose, save, onResetSave }: ArchiveDrawerProps) {
  const [tab, setTab] = useState<ArchiveTab>('endings');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const level = getPlayerLevel(save.xp);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game Archive"
      className="fixed inset-0 z-50 flex justify-end bg-[#060406]/75"
    >
      <div className="w-full max-w-xl h-full bg-[#140b11] border-l border-[#f472b6]/35 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#f472b6]/20">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#fdf2f8]">
              Cellar Archive
            </h2>
            <p className="text-xs text-[#c4a3b6] font-mono-num mt-0.5">
              Lv.{level} · {save.unlockedEndings.length}/11 Endings · {save.purchasedSouls.length}/54 Souls
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Archive"
            className="p-2 rounded-lg border border-[#f472b6]/25 text-[#fbcfe8] hover:bg-[#281522] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 px-6 py-3 border-b border-[#f472b6]/15 overflow-x-auto">
          {(
            [
              ['endings', '11 Endings'],
              ['drinks', '12 Drinks'],
              ['rules', '15 Rules'],
              ['souls', '54 Souls'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={[
                'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer',
                tab === key
                  ? 'bg-[#f472b6] text-[#0d080c]'
                  : 'bg-[#0d080c] text-[#dfc3d3] hover:text-[#fdf2f8]',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto glass-scrollbar px-6 py-4 space-y-3">
          {tab === 'endings' &&
            ENDING_LIST.map((end) => {
              const unlocked = save.unlockedEndings.includes(end.id);
              return (
                <div
                  key={end.id}
                  className={[
                    'p-3.5 rounded-lg border',
                    unlocked
                      ? 'bg-[#20111b] border-[#f472b6]/40'
                      : 'bg-[#0d080c] border-[#f472b6]/15',
                  ].join(' ')}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#fdf2f8]">
                      {end.number}. {end.title}
                    </span>
                    <span className="text-[11px] font-medium text-[#fbcfe8]">
                      {unlocked ? end.type : 'Locked'}
                    </span>
                  </div>
                  <p className="text-xs text-[#e7cfdd] mt-1">
                    {unlocked ? end.summary : end.requirement}
                  </p>
                  {unlocked && (
                    <p className="text-[11px] text-[#ab879d] mt-1">
                      How reached: {end.requirement}
                    </p>
                  )}
                </div>
              );
            })}

          {tab === 'drinks' &&
            DRINK_LIST.map((drink) => (
              <div
                key={drink.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/15"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: drink.liquidColor }}
                    />
                    <span className="font-display text-sm font-semibold text-[#fdf2f8]">
                      {drink.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#c4a3b6] mt-1">{drink.shortNote}</p>
                  <p className="text-[11px] text-[#9c788e] mt-0.5">{drink.unlockLabel}</p>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#fbcfe8] shrink-0">
                  {drink.baseAbv === null ? 'Var' : drink.baseAbv > 0 ? `+${drink.baseAbv}` : drink.baseAbv}
                </span>
              </div>
            ))}

          {tab === 'rules' &&
            RULE_LIST.map((rule) => (
              <div
                key={rule.id}
                className="p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/15"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[#fdf2f8]">{rule.name}</span>
                  <span className="font-mono-num text-xs text-[#fbcfe8]">
                    {rule.rerollCost}g reroll
                  </span>
                </div>
                <p className="text-xs text-[#c4a3b6] mt-1">{rule.description}</p>
              </div>
            ))}

          {tab === 'souls' &&
            ALL_SOULS.map((soul) => {
              const owned = save.purchasedSouls.includes(soul.id);
              return (
                <div
                  key={soul.id}
                  className={[
                    'flex items-start justify-between gap-3 p-3 rounded-lg border',
                    owned
                      ? 'bg-[#1f111a] border-[#f472b6]/40'
                      : 'bg-[#0d080c] border-[#f472b6]/12',
                  ].join(' ')}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#fdf2f8]">{soul.name}</div>
                    <div className="text-xs text-[#c4a3b6] mt-0.5">{soul.effect}</div>
                  </div>
                  <span className="text-[11px] font-mono-num text-[#fbcfe8] shrink-0">
                    {owned ? 'Owned' : `${soul.cost}g`}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Footer with safe inline reset */}
        <div className="px-6 py-3.5 border-t border-[#f472b6]/20 flex items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-[#f472b6] hover:text-[#ff99c8] cursor-pointer"
            >
              Reset save progress
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#ff99c8]">Wipe stats & souls?</span>
              <button
                type="button"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded bg-[#db2777] text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#c4a3b6] hover:text-[#fdf2f8] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
          <span className="text-[11px] font-mono-num text-[#9c788e]">
            {save.totalWins}W / {save.totalLosses}L / {save.totalOverkills} OK
          </span>
        </div>
      </div>
    </div>
  );
}
