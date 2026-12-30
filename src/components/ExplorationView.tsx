import { useState } from 'react';
import {
  ALL_SOULS,
  BAR_INTERIOR_SCENE,
  PAINTING_LORE,
  RESTROOM_MIRROR_SCENE,
} from '../game/data';
import { canPurchaseSoul, countCursedSouls, getPlayerLevel } from '../game/rules';
import type { EndingId, PersistentSave, SoulCategory } from '../game/types';

interface ExplorationViewProps {
  mode: 'bar' | 'restroom';
  save: PersistentSave;
  onBuySoul: (soulId: string) => void;
  onInspectPainting: (loc: 'bar' | 'restroom' | 'private_room') => void;
  onFindBunny: () => void;
  onClaimMirrorKey: (key: 'silver' | 'golden') => void;
  onVisitPrivateRoom: () => void;
  onTriggerEnding: (endingId: EndingId) => void;
  onStoryDoorChoice: (choice: 'open_door' | 'close_hell') => void;
  onNextDuel: () => void;
  onOpenGifStudio: () => void;
  onOpenArchive: () => void;
  onOpenSaveData: () => void;
  onQuitToMenu: () => void;
  eventNotice: string | null;
}

const SHOP_TABS: { key: SoulCategory; label: string }[] = [
  { key: 'sin', label: 'Sin Souls (35)' },
  { key: 'lost', label: 'Lost (3)' },
  { key: 'virtue', label: 'Virtue (7)' },
  { key: 'single_round', label: '1-Round (4)' },
  { key: 'cursed', label: 'Cursed (3)' },
];

export function ExplorationView({
  mode,
  save,
  onBuySoul,
  onInspectPainting,
  onFindBunny,
  onClaimMirrorKey,
  onVisitPrivateRoom,
  onTriggerEnding,
  onStoryDoorChoice,
  onNextDuel,
  onOpenGifStudio,
  onOpenArchive,
  onOpenSaveData,
  onQuitToMenu,
  eventNotice,
}: ExplorationViewProps) {
  const [tab, setTab] = useState<SoulCategory>(mode === 'restroom' ? 'cursed' : 'sin');
  const isBar = mode === 'bar';
  const sceneSrc = isBar ? BAR_INTERIOR_SCENE : RESTROOM_MIRROR_SCENE;
  const playerLevel = getPlayerLevel(save.xp);
  const cursedCount = countCursedSouls(save.purchasedSouls);

  const canClaimSilver =
    isBar && save.storyLevel >= 1 && save.storyWinsAtCurrentLevel >= 3 && !save.hasSilverKey;
  const canClaimGolden =
    isBar && save.storyLevel >= 2 && save.storyWinsAtCurrentLevel >= 3 && !save.hasGoldenKey;
  const canOpenLevel3Door = isBar && save.storyLevel === 3 && save.storyWinsAtCurrentLevel >= 3;

  const soulsInTab = ALL_SOULS.filter((s) => s.category === tab);

  return (
    <main className="min-h-screen w-full bg-[#090609] text-[#fdf2f8] px-4 sm:px-8 py-6">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Top bar summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#f472b6]/20">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf2f8]">
              {isBar ? 'The Infernal Bar' : 'The Tarnished Restroom'}
            </h1>
            <p className="text-xs text-[#c4a3b6] mt-1 font-mono-num">
              {save.storyLevel === 5
                ? `99 Showdowns · Round ${save.showdownRound}`
                : `Story Level ${save.storyLevel} · ${save.storyWinsAtCurrentLevel}/3 wins`}
              {' · '}Lv.{playerLevel} · {save.coins} coins · {save.candles} candles · {save.purchasedSouls.length}/54 souls
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onQuitToMenu}
              className="px-3.5 py-2 rounded-lg border border-[#f472b6]/25 text-xs font-medium text-[#ebd5e2] hover:bg-[#251420] cursor-pointer whitespace-nowrap"
            >
              Main Menu
            </button>
            <button
              type="button"
              onClick={onOpenSaveData}
              className="px-3.5 py-2 rounded-lg border border-[#f472b6]/35 text-xs font-medium text-[#fbcfe8] hover:bg-[#251420] cursor-pointer whitespace-nowrap"
            >
              Save Data
            </button>
            <button
              type="button"
              onClick={onOpenGifStudio}
              className="px-3.5 py-2 rounded-lg border border-[#f472b6]/35 text-xs font-medium text-[#fbcfe8] hover:bg-[#251420] cursor-pointer whitespace-nowrap"
            >
              GIF Studio
            </button>
            <button
              type="button"
              onClick={onOpenArchive}
              className="px-3.5 py-2 rounded-lg border border-[#f472b6]/25 text-xs font-medium text-[#ebd5e2] hover:bg-[#251420] cursor-pointer whitespace-nowrap"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={onNextDuel}
              className="px-5 py-2 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
            >
              {save.storyLevel === 4 && save.storyWinsAtCurrentLevel >= 3
                ? 'Approach Final Glass'
                : 'Return to Table'}
            </button>
          </div>
        </div>

        {eventNotice && (
          <div className="rounded-lg bg-[#20111b] border border-[#f472b6]/40 px-4 py-3 text-sm text-[#fdf2f8]">
            {eventNotice}
          </div>
        )}

        {/* Illustrated Scene Banner + Interactive Hotspots */}
        <section className="relative rounded-xl overflow-hidden border border-[#f472b6]/30 bg-[#140b11]">
          <div className="relative aspect-[16/7] min-h-[220px] max-h-[340px] w-full overflow-hidden">
            <img
              src={sceneSrc}
              alt={isBar ? 'Infernal bar interior' : 'Restroom mirror'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.08]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090609] via-[#090609]/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-wrap items-end justify-between gap-3">
              <div className="max-w-lg">
                <div className="text-xs font-medium text-[#fbcfe8]">
                  {isBar ? 'Between rounds' : 'Recovering from a hangover'}
                </div>
                <p className="text-sm text-[#f6e5ef] mt-1">
                  {isBar
                    ? 'Spend coins on glowing Souls, inspect secrets tucked into the woodwork, or answer the door when your wins add up.'
                    : 'Catch your breath by the basin. The mirror holds Cursed Souls for 10 coins each—or linger too long and lose yourself.'}
                </p>
              </div>
              {save.hasGoddessFragment && (
                <div className="text-xs font-semibold text-[#f9a8d4]">
                  Holding: Goddess Fragment
                </div>
              )}
            </div>
          </div>

          {/* Room exploration actions */}
          <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-[#f472b6]/20">
            {isBar ? (
              <>
                <button
                  type="button"
                  onClick={() => onInspectPainting('bar')}
                  className="text-left p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/20 hover:border-[#fbcfe8] transition-colors cursor-pointer"
                >
                  <div className="text-sm font-semibold text-[#fdf2f8]">
                    {PAINTING_LORE.bar.title}
                  </div>
                  <div className="text-xs text-[#c4a3b6] mt-1">
                    {save.paintingsInspected.includes('bar')
                      ? 'Already inspected.'
                      : 'Examine the frame behind the bottles.'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onFindBunny}
                  disabled={save.blackBunnyFound}
                  className="text-left p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/20 hover:border-[#fbcfe8] disabled:opacity-55 disabled:cursor-default transition-colors cursor-pointer"
                >
                  <div className="text-sm font-semibold text-[#fdf2f8]">
                    Hidden Black Bunny
                  </div>
                  <div className="text-xs text-[#c4a3b6] mt-1">
                    {save.blackBunnyFound
                      ? 'Found (+50 coins claimed).'
                      : 'Search beneath the velvet stools (+50 coins).'}
                  </div>
                </button>

                {(canClaimSilver || canClaimGolden) && (
                  <button
                    type="button"
                    onClick={() => onClaimMirrorKey(canClaimSilver ? 'silver' : 'golden')}
                    className="text-left p-3.5 rounded-lg bg-[#261220] border border-[#fbcfe8]/60 hover:bg-[#381c2e] transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#fbcfe8]">
                      Wall Mirror ({canClaimSilver ? 'Silver Soul' : 'Golden Soul'})
                    </div>
                    <div className="text-xs text-[#f0d8e6] mt-1">
                      Free Key Soul available after 3 wins!
                    </div>
                  </button>
                )}

                {save.overkillAvailableForRoom && (
                  <button
                    type="button"
                    onClick={onVisitPrivateRoom}
                    className="text-left p-3.5 rounded-lg bg-[#2d1424] border border-[#db2777]/60 hover:border-[#ff99c8] transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#ff99c8]">
                      Enter Private Room
                    </div>
                    <div className="text-xs text-[#edd3e2] mt-1">
                      Unlocked by Overkill ({save.privateRoomVisits}/3 nights). Reveals Private Room painting & unlocks Lustful Soul.
                    </div>
                  </button>
                )}

                {save.storyLevel >= 3 && (
                  <button
                    type="button"
                    onClick={() => onInspectPainting('private_room')}
                    className="text-left p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/20 hover:border-[#fbcfe8] transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#fdf2f8]">
                      {PAINTING_LORE.private_room.title}
                    </div>
                    <div className="text-xs text-[#c4a3b6] mt-1">
                      {save.paintingsInspected.includes('private_room')
                        ? 'Already inspected.'
                        : 'Sneak a glance at the third painting.'}
                    </div>
                  </button>
                )}

                {canOpenLevel3Door && (
                  <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-lg bg-[#24131f] border border-[#f472b6]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-display text-base font-semibold text-[#fbcfe8]">
                        The Arched Door Awaits (Story Level 3 Complete)
                      </div>
                      <p className="text-xs text-[#ebd5e2] mt-0.5">
                        Keys: {save.hasSilverKey ? 'Silver' : '—'} / {save.hasGoldenKey ? 'Golden' : '—'} · Cursed Souls: {cursedCount}/3 · Goddess Fragment: {save.hasGoddessFragment ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onStoryDoorChoice('open_door')}
                        className="px-4 py-2 rounded-lg border border-[#f472b6]/55 text-xs font-semibold text-[#fbcfe8] hover:bg-[#402035] cursor-pointer whitespace-nowrap"
                      >
                        I want to open the door
                      </button>
                      <button
                        type="button"
                        onClick={() => onStoryDoorChoice('close_hell')}
                        className="px-4 py-2 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] cursor-pointer whitespace-nowrap"
                      >
                        I want to close Hell
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onInspectPainting('restroom')}
                  className="text-left p-3.5 rounded-lg bg-[#0d080c] border border-[#f472b6]/20 hover:border-[#fbcfe8] transition-colors cursor-pointer"
                >
                  <div className="text-sm font-semibold text-[#fdf2f8]">
                    {PAINTING_LORE.restroom.title}
                  </div>
                  <div className="text-xs text-[#c4a3b6] mt-1">
                    {save.paintingsInspected.includes('restroom')
                      ? 'Already inspected.'
                      : 'Examine the cracked frame beside the sconce.'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onTriggerEnding('cocytus')}
                  className="text-left p-3.5 rounded-lg bg-[#20111b] border border-[#db2777]/40 hover:border-[#ff99c8] transition-colors cursor-pointer"
                >
                  <div className="text-sm font-semibold text-[#ff99c8]">
                    Linger by the cold sink
                  </div>
                  <div className="text-xs text-[#c4a3b6] mt-1">
                    Stop fighting the dizziness (triggers Cocytus Bad End).
                  </div>
                </button>

                {save.lastLossWasOverkill && (
                  <button
                    type="button"
                    onClick={() => onTriggerEnding('darling_died')}
                    className="text-left p-3.5 rounded-lg bg-[#301322] border border-[#db2777]/65 hover:border-[#ff5ca8] transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#ff5ca8]">
                      Rush back down the dark stairs
                    </div>
                    <div className="text-xs text-[#e8cddb] mt-1">
                      Overkill hangover event (triggers Darling Died Bad End).
                    </div>
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        {/* 54 Souls Shop */}
        <section className="rounded-xl bg-[#140b11] border border-[#f472b6]/25 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#fdf2f8]">
                Soul Counter
              </h2>
              <p className="text-xs text-[#c4a3b6]">
                Unlock all 7 Sin bottles, card tiers Lv.2–4, Virtue caps, single-round buffs, and Cursed mirror souls.
              </p>
            </div>
            <div className="font-mono-num text-base font-bold text-[#fbcfe8]">
              {save.coins} coins
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b border-[#f472b6]/15 pb-3">
            {SHOP_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={[
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  tab === t.key
                    ? 'bg-[#f472b6] text-[#0d080c]'
                    : 'bg-[#0d080c] text-[#dfc3d3] hover:text-[#fdf2f8]',
                ].join(' ')}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto glass-scrollbar pr-1">
            {soulsInTab.map((soul) => {
              const owned = save.purchasedSouls.includes(soul.id);
              const activeSingle = save.activeSingleRoundSouls.includes(soul.id);
              const check = canPurchaseSoul(save, soul.id);
              const showRestroomHint = soul.category === 'cursed' && isBar;
              const disabled = !check.ok || showRestroomHint;

              return (
                <div
                  key={soul.id}
                  className={[
                    'flex flex-col justify-between p-3.5 rounded-lg border',
                    owned && soul.category !== 'single_round'
                      ? 'bg-[#1e111a] border-[#f472b6]/45'
                      : 'bg-[#0d080c] border-[#f472b6]/15',
                  ].join(' ')}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#fdf2f8] truncate">
                        {soul.name}
                      </span>
                      <span className="font-mono-num text-xs text-[#fbcfe8] shrink-0">
                        {soul.cost}g
                      </span>
                    </div>
                    <p className="text-xs text-[#c4a3b6] mt-1 leading-snug">
                      {soul.effect}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#f472b6]/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#9c788e] truncate">
                      {owned && soul.category !== 'single_round' && !(soul.category === 'sin' && soul.tier === 5)
                        ? 'Owned'
                        : activeSingle
                          ? 'Active next round'
                          : showRestroomHint
                            ? 'Found in restroom mirror'
                            : check.ok
                              ? 'Available'
                              : check.reason}
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onBuySoul(soul.id)}
                      className="px-3 py-1 rounded-md bg-[#281522] border border-[#f472b6]/40 text-xs font-medium text-[#fbcfe8] hover:bg-[#402035] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                    >
                      {owned && soul.category !== 'single_round' && !(soul.category === 'sin' && soul.tier === 5)
                        ? 'Owned'
                        : 'Buy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
