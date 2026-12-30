import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, BookOpen, ImagePlus, Home, Save } from 'lucide-react';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { CandlePips } from './components/CandlePips';
import { CardHand } from './components/CardHand';
import { CharacterStage } from './components/CharacterStage';
import { CoinFlipOverlay } from './components/CoinFlipOverlay';
import { ExplorationView } from './components/ExplorationView';
import { GifCustomizerModal } from './components/GifCustomizerModal';
import { GlassSvg } from './components/GlassSvg';
import {
  ConfirmNewGameModal,
  EndingModal,
  PauseModal,
  RoundEndModal,
} from './components/StatusModal';
import { TitleScreen } from './components/TitleScreen';
import {
  CARDS,
  DIALOGUE_LINES,
  DRINKS,
  ENDINGS,
  PAINTING_LORE,
} from './game/data';
import {
  DISCARD_COIN_VALUE,
  TRICK_TAX_COST,
  canPlayCard,
  clampAbv,
  clampCoins,
  computeMood,
  countCursedSouls,
  createInitialDuel,
  createInitialSave,
  getAllUnlockedPlayableCards,
  getBaseHandSize,
  getChangeGlassCost,
  getCoinMultiplier,
  getEffectiveGlassAbv,
  getMaxCandlesForLevel,
  getPlayerLevel,
  getRuleRerollCost,
  getStatusModifierPerGlass,
  getXpProgress,
  hydrateSave,
  nextUid,
  pickRandomLine,
  pourThreeGlasses,
  purchaseSoul,
  rerollRule,
  resolveTurnAfterDrinks,
  startNextTurnAfterDiscard,
  syncCandlesOnLevelUp,
  unlockEnding,
} from './game/rules';
import type {
  AppScreen,
  CardInstance,
  DuelState,
  EndingId,
  EndingSnapshot,
  GifAssetMap,
  GifMoodSlot,
  GlassState,
  PersistentSave,
} from './game/types';
import {
  clearAllGifSlots,
  loadAllGifAssets,
  readImageFileAsDataUrl,
  saveGifSlot,
} from './lib/gifStorage';
import { SaveDataModal } from './components/SaveDataModal';
import {
  buildRefPayload,
  downloadRefFile,
  parseRefFile,
  serializeRefFile,
  type RefSavePayload,
} from './lib/refSave';
import { sound } from './lib/sound';

const SAVE_STORAGE_KEY = 'drunken_gif_reflux_save_v1';
const AUTO_SAVE_ENABLED_KEY = 'drunken_gif_reflux_autosave_enabled_v1';
const MANUAL_SLOT_KEY = 'drunken_gif_reflux_manual_slot_v1';
const BACKUP_SLOT_KEY = 'drunken_gif_reflux_backup_slot_v1';
const AUTOSAVE_TIME_KEY = 'drunken_gif_reflux_autosave_time_v1';
const AUTOSAVE_DUEL_KEY = 'drunken_gif_reflux_autosave_duel_v1';

function loadSaveFromStorage(): PersistentSave {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialSave();
    return hydrateSave(JSON.parse(raw));
  } catch {
    return createInitialSave();
  }
}

function loadRefSlot(key: string): RefSavePayload | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = parseRefFile(raw);
    return parsed.ok ? parsed.payload : null;
  } catch {
    return null;
  }
}

function loadAutoSaveEnabled(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_SAVE_ENABLED_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

function loadAutoSavedDuel(fallbackSave: PersistentSave): DuelState {
  try {
    const raw = localStorage.getItem(AUTOSAVE_DUEL_KEY);
    if (!raw) return createInitialDuel(fallbackSave);
    const parsed = parseRefFile(raw);
    if (parsed.ok && parsed.payload.duel) return parsed.payload.duel;
    return createInitialDuel(fallbackSave);
  } catch {
    return createInitialDuel(fallbackSave);
  }
}

export default function App() {
  const [save, setSave] = useState<PersistentSave>(() => loadSaveFromStorage());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'duel';
    }
    return 'title';
  });
  const [duel, setDuel] = useState<DuelState>(() => loadAutoSavedDuel(loadSaveFromStorage()));
  const [paused, setPaused] = useState(false);
  const [gifStudioOpen, setGifStudioOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [saveDataOpen, setSaveDataOpen] = useState(false);
  const [confirmNewGameOpen, setConfirmNewGameOpen] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(() => loadAutoSaveEnabled());
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTOSAVE_TIME_KEY);
    } catch {
      return null;
    }
  });
  const [manualSlot, setManualSlot] = useState<RefSavePayload | null>(() => loadRefSlot(MANUAL_SLOT_KEY));
  const [backupSlot, setBackupSlot] = useState<RefSavePayload | null>(() => loadRefSlot(BACKUP_SLOT_KEY));
  const [flashbackOpen, setFlashbackOpen] = useState(false);
  const [activeEnding, setActiveEnding] = useState<EndingId | null>(null);
  const [endingSnapshot, setEndingSnapshot] = useState<EndingSnapshot | null>(null);
  const [exploreNotice, setExploreNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [gifAssets, setGifAssets] = useState<GifAssetMap>({
    idle: null,
    tipsy: null,
    drunk: null,
    smug: null,
    player: null,
  });

  const timeoutsRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearScheduled = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Load saved custom GIFs from IndexedDB on mount
  useEffect(() => {
    loadAllGifAssets().then(setGifAssets).catch(() => {});
    return () => {
      clearScheduled();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearScheduled]);

  // Auto-save persistent save + active duel state to localStorage when enabled
  useEffect(() => {
    sound.setMuted(save.muted);
    if (!autoSaveEnabled) return;
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
      const payload = buildRefPayload({
        save,
        duel,
        screen,
        label: 'Auto Save',
      });
      localStorage.setItem(AUTOSAVE_DUEL_KEY, serializeRefFile(payload));
      localStorage.setItem(AUTOSAVE_TIME_KEY, payload.savedAt);
      setLastAutoSavedAt(payload.savedAt);
    } catch {
      // Ignore quota errors cleanly
    }
  }, [save, duel, screen, autoSaveEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_SAVE_ENABLED_KEY, String(autoSaveEnabled));
    } catch {
      // Ignore
    }
  }, [autoSaveEnabled]);

  // Sync body[data-state] for game shell contract & tests
  useEffect(() => {
    let state: string = 'playing';
    if (screen === 'title') state = 'title';
    else if (screen === 'ending') state = 'gameover';
    else if (paused) state = 'paused';
    document.body.dataset.state = state;
  }, [screen, paused]);

  // Ghost bar decay for trailing damage/intoxication indicator
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDuel((prev) => {
        if (prev.playerGhostIntox === prev.playerIntox && prev.opponentGhostIntox === prev.opponentIntox) {
          return prev;
        }
        return {
          ...prev,
          playerGhostIntox: prev.playerIntox,
          opponentGhostIntox: prev.opponentIntox,
        };
      });
    }, 520);
    return () => window.clearTimeout(timer);
  }, [duel.playerIntox, duel.opponentIntox]);

  const triggerEnding = useCallback(
    (endingId: EndingId, baseSave?: PersistentSave) => {
      clearScheduled();
      const working = baseSave ?? save;
      const updated = unlockEnding(working, endingId);
      setSave(updated);
      setActiveEnding(endingId);
      setEndingSnapshot({
        endingId,
        storyLevel: updated.storyLevel,
        showdownRound: updated.showdownRound,
        playerLevel: getPlayerLevel(updated.xp),
        coins: updated.coins,
        soulsCollected: updated.purchasedSouls.length,
        endingsUnlocked: updated.unlockedEndings.length,
        overkills: updated.totalOverkills,
      });
      setFlashbackOpen(false);
      setPaused(false);
      setScreen('ending');
    },
    [clearScheduled, save],
  );

  // Global keyboard shortcuts (P/Escape pause, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'm' || e.key === 'M') {
        setSave((prev) => ({ ...prev, muted: !prev.muted }));
        return;
      }

      if (e.key === 'Escape') {
        if (confirmNewGameOpen) {
          setConfirmNewGameOpen(false);
          return;
        }
        if (saveDataOpen) {
          setSaveDataOpen(false);
          return;
        }
        if (gifStudioOpen) {
          setGifStudioOpen(false);
          return;
        }
        if (archiveOpen) {
          setArchiveOpen(false);
          return;
        }
        if (screen === 'duel' && duel.phase === 'targeting') {
          setDuel((prev) => ({ ...prev, phase: 'card_play', pendingCardUid: null }));
          return;
        }
        if (screen === 'duel' && duel.phase !== 'round_end') {
          setPaused((p) => !p);
        }
      } else if ((e.key === 'p' || e.key === 'P') && screen === 'duel' && duel.phase !== 'round_end') {
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, gifStudioOpen, archiveOpen, saveDataOpen, confirmNewGameOpen, duel.phase]);

  // GIF Studio handlers
  const handleUploadSlot = useCallback(
    async (slot: GifMoodSlot, file: File) => {
      const dataUrl = await readImageFileAsDataUrl(file);
      await saveGifSlot(slot, dataUrl);
      setGifAssets((prev) => ({ ...prev, [slot]: dataUrl }));
      showToast(`Uploaded custom ${slot === 'idle' ? 'main' : slot} portrait.`);
    },
    [showToast],
  );

  const handleClearSlot = useCallback(
    async (slot: GifMoodSlot) => {
      await saveGifSlot(slot, null);
      setGifAssets((prev) => ({ ...prev, [slot]: null }));
      showToast('Removed custom image.');
    },
    [showToast],
  );

  const handleResetAllGifs = useCallback(async () => {
    await clearAllGifSlots();
    setGifAssets({ idle: null, tipsy: null, drunk: null, smug: null, player: null });
    showToast('Restored default bartender artwork.');
  }, [showToast]);

  const startFreshDuel = useCallback(
    (targetSave?: PersistentSave) => {
      clearScheduled();
      const s = targetSave ?? save;
      const synced = syncCandlesOnLevelUp(s);
      setSave(synced);
      setDuel(createInitialDuel(synced));
      setPaused(false);
      setExploreNotice(null);
      setScreen('duel');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearScheduled, save],
  );

  const handleQuitToMenu = useCallback(() => {
    clearScheduled();
    setPaused(false);
    setFlashbackOpen(false);
    setGifStudioOpen(false);
    setArchiveOpen(false);
    setSaveDataOpen(false);
    setConfirmNewGameOpen(false);
    setActiveEnding(null);
    setScreen('title');
  }, [clearScheduled]);

  const hasSavedProgress =
    save.xp > 0 ||
    save.totalWins > 0 ||
    save.totalLosses > 0 ||
    save.purchasedSouls.length > 0 ||
    save.unlockedEndings.length > 0 ||
    save.coins !== 120 ||
    save.storyLevel > 1;

  const hasActiveRunProgress =
    duel.turn > 1 || duel.playerIntox > 0 || duel.opponentIntox > 0;

  const handleConfirmNewGame = useCallback(() => {
    clearScheduled();
    // Preserve current save in Local Rollback Backup before resetting
    try {
      const backupPayload = buildRefPayload({
        save,
        duel,
        screen,
        label: 'Before New Game',
      });
      localStorage.setItem(BACKUP_SLOT_KEY, serializeRefFile(backupPayload));
      setBackupSlot(backupPayload);
    } catch {
      // Ignore quota errors on convenience backup
    }

    const baseFresh = createInitialSave();
    const fresh: PersistentSave = {
      ...baseFresh,
      characterName: save.characterName,
      characterTagline: save.characterTagline,
      muted: save.muted,
    };
    const freshDuel = createInitialDuel(fresh);

    try {
      localStorage.removeItem(AUTOSAVE_DUEL_KEY);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore quota errors
    }

    setSave(fresh);
    setDuel(freshDuel);
    setPaused(false);
    setConfirmNewGameOpen(false);
    setExploreNotice(null);
    setActiveEnding(null);
    setFlashbackOpen(false);
    setScreen('duel');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    showToast('Started a new game (previous save backed up).');
  }, [clearScheduled, save, duel, screen, showToast]);

  const handleRequestNewGame = useCallback(() => {
    if (hasSavedProgress || hasActiveRunProgress) {
      setConfirmNewGameOpen(true);
      return;
    }
    handleConfirmNewGame();
  }, [hasSavedProgress, hasActiveRunProgress, handleConfirmNewGame]);

  const applyLoadedPayload = useCallback(
    async (payload: RefSavePayload, message: string) => {
      clearScheduled();
      setSave(payload.save);
      setDuel(payload.duel ?? createInitialDuel(payload.save));
      setPaused(false);
      setFlashbackOpen(false);
      setActiveEnding(null);
      if (payload.gifAssets) {
        const slots: GifMoodSlot[] = ['idle', 'tipsy', 'drunk', 'smug', 'player'];
        const nextAssets: GifAssetMap = { ...gifAssets };
        for (const slot of slots) {
          if (slot in payload.gifAssets) {
            const val = payload.gifAssets[slot] ?? null;
            nextAssets[slot] = val;
            await saveGifSlot(slot, val).catch(() => {});
          }
        }
        setGifAssets(nextAssets);
      }
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload.save));
      } catch {
        // Ignore quota errors
      }
      setScreen(payload.screen === 'title' ? 'duel' : payload.screen);
      showToast(message);
    },
    [clearScheduled, gifAssets, showToast],
  );

  const handleSaveManual = useCallback(() => {
    const payload = buildRefPayload({ save, duel, screen, label: 'Manual Save' });
    try {
      localStorage.setItem(MANUAL_SLOT_KEY, serializeRefFile(payload));
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
      setManualSlot(payload);
      sound.playCoin();
      showToast('Game saved.');
    } catch {
      showToast('Could not save (browser storage full).');
    }
  }, [save, duel, screen, showToast]);

  const handleLoadManual = useCallback(() => {
    if (!manualSlot) {
      showToast('No manual save found.');
      return;
    }
    void applyLoadedPayload(manualSlot, 'Loaded saved game.');
  }, [manualSlot, applyLoadedPayload, showToast]);

  const handleCreateBackup = useCallback(() => {
    const payload = buildRefPayload({ save, duel, screen, label: 'Local Backup' });
    try {
      localStorage.setItem(BACKUP_SLOT_KEY, serializeRefFile(payload));
      setBackupSlot(payload);
      sound.playCoin();
      showToast('Backup snapshot created.');
    } catch {
      showToast('Could not create backup (storage full).');
    }
  }, [save, duel, screen, showToast]);

  const handleRestoreBackup = useCallback(() => {
    if (!backupSlot) {
      showToast('No backup found.');
      return;
    }
    void applyLoadedPayload(backupSlot, 'Backup restored.');
  }, [backupSlot, applyLoadedPayload, showToast]);

  const handleExportRef = useCallback(
    (includeGifs: boolean) => {
      const payload = buildRefPayload({
        save,
        duel,
        screen,
        gifAssets,
        includeGifs,
        label: 'Exported .ref',
      });
      downloadRefFile(payload);
      sound.playCoin();
      showToast('Exported .ref save file.');
    },
    [save, duel, screen, gifAssets, showToast],
  );

  const handleImportRefFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      const parsed = parseRefFile(text);
      if (!parsed.ok) {
        throw new Error(parsed.error);
      }
      // Save current state as local backup before overwriting
      try {
        const preBackup = buildRefPayload({ save, duel, screen, label: 'Pre-import backup' });
        localStorage.setItem(BACKUP_SLOT_KEY, serializeRefFile(preBackup));
        setBackupSlot(preBackup);
      } catch {
        // Ignore quota error on convenience backup
      }
      await applyLoadedPayload(parsed.payload, `Restored from ${file.name}.`);
      try {
        localStorage.setItem(MANUAL_SLOT_KEY, serializeRefFile(parsed.payload));
        setManualSlot(parsed.payload);
      } catch {
        // Ignore quota error
      }
    },
    [save, duel, screen, applyLoadedPayload],
  );

  // Core Duel Actions
  const handleChangeGlasses = () => {
    if (duel.phase !== 'pour') return;
    const cost = getChangeGlassCost(duel, save);
    if (cost > save.coins) {
      showToast(`Need ${cost} coins to Change glasses.`);
      return;
    }
    sound.playClink();
    const nextSave = cost > 0 ? { ...save, coins: clampCoins(save.coins - cost) } : save;
    const nextGlasses = pourThreeGlasses(nextSave, duel.activeRules, duel.opponentIntox);
    setSave(nextSave);
    setDuel((prev) => ({
      ...prev,
      glasses: nextGlasses,
      freeChangesLeft: Math.max(0, prev.freeChangesLeft - 1),
      paidChangesUsed: prev.freeChangesLeft > 0 ? prev.paidChangesUsed : prev.paidChangesUsed + 1,
      lastEventLog:
        cost === 0
          ? 'Poured a fresh lineup (free Change).'
          : `Paid ${cost} coins for a fresh lineup.`,
    }));
  };

  const handleLockIn = () => {
    if (duel.phase !== 'pour') return;
    sound.playShuffle();
    setDuel((prev) => ({
      ...prev,
      phase: 'shuffling',
      dialogue: pickRandomLine(DIALOGUE_LINES.shuffle),
      lastEventLog: 'Shuffling the three glasses...',
    }));
    schedule(() => {
      setDuel((prev) => {
        const shuffled = [...prev.glasses];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return {
          ...prev,
          phase: 'card_play',
          glasses: shuffled.map((g) => ({ ...g, revealed: false })),
          playerDrankAbvThisTurn: 0,
          opponentDrankAbvThisTurn: 0,
          lastEventLog: 'Glasses shuffled! Play Deception cards or pick a glass.',
        };
      });
    }, 560);
  };

  const handleRerollRule = (index: number) => {
    const result = rerollRule(duel, save, index);
    if (!result.ok) {
      showToast(result.message);
      return;
    }
    sound.playCoin();
    setSave(result.save);
    setDuel(result.duel);
    showToast(result.message);
  };

  const consumePlayedCard = (current: DuelState, cardUid: string): DuelState => ({
    ...current,
    hand: current.hand.filter((c) => c.uid !== cardUid),
    pendingCardUid: null,
  });

  const handlePlayCard = (card: CardInstance) => {
    const check = canPlayCard(card, duel, save);
    if (!check.ok) {
      showToast(check.reason);
      return;
    }

    const nextSave =
      check.tax > 0 ? { ...save, coins: clampCoins(save.coins - TRICK_TAX_COST) } : save;
    const def = CARDS[card.cardId];

    // Cards requiring a glass target enter targeting phase
    if (def.needsGlassTarget) {
      sound.playCard();
      setSave(nextSave);
      setDuel((prev) => ({
        ...prev,
        phase: 'targeting',
        pendingCardUid: card.uid,
        lastEventLog: `Select a glass for ${def.name} (Lv.${check.level}).`,
      }));
      return;
    }

    setSave(nextSave);

    if (card.cardId === 'double_fist') {
      sound.playCard();
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        return {
          ...next,
          phase: 'glass_select',
          doubleFistActive: true,
          doubleFistLevel: check.level,
          doubleFistPicksLeft: 2,
          doubleFistAccumAbv: 0,
          lastEventLog: `Double-Fist Lv.${check.level}! Pick 2 glasses to drink.`,
        };
      });
      return;
    }

    if (card.cardId === 'cool_off') {
      sound.playSip(false);
      const lowers = [8, 8, 8, 10][check.level - 1];
      const maxLoss = [3, 2, 1, 1][check.level - 1];
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        const newMax = next.playerMaxIntox - maxLoss;
        return {
          ...next,
          playerIntox: Math.max(0, next.playerIntox - lowers),
          playerMaxIntox: newMax,
          lastEventLog:
            newMax <= 0
              ? `Cool Off dropped your Max Intoxication to ${newMax}! Pick a glass to trigger fate.`
              : `Cool Off: -${lowers} Intox, -${maxLoss} Max Intox (now ${newMax}).`,
        };
      });
      return;
    }

    if (card.cardId === 'bell_of_confusion') {
      sound.playBell();
      const failChance = [0.5, 0.3, 0.1, 0][check.level - 1];
      const succeeded = Math.random() >= failChance;
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        return {
          ...next,
          phase: 'glass_select',
          bellActive: succeeded,
          bellLevel: check.level,
          mood: succeeded ? 'drunk' : 'smug',
          moodShakeKey: prev.moodShakeKey + 1,
          lastEventLog: succeeded
            ? `Bell of Confusion rang! ${nextSave.characterName} will drink 2 glasses after your pick.`
            : `Bell of Confusion fizzled (${Math.round(failChance * 100)}% fail). Proceed to glass selection.`,
        };
      });
      return;
    }

    if (card.cardId === 'doping') {
      sound.playCard();
      const count = Math.max(1, duel.glassesDrunkByPlayer);
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        const livers: CardInstance[] = Array.from({ length: count }).map(() => ({
          uid: nextUid('liver'),
          cardId: 'demons_liver',
          level: check.level,
          turnsRemaining: 2,
        }));
        return {
          ...next,
          hand: [...next.hand, ...livers],
          lastEventLog: `Doping granted ${count} Demon's Liver Lv.${check.level} (-${check.level} ABV/glass for 2 turns).`,
        };
      });
      return;
    }

    if (card.cardId === 'resetting_shot') {
      sound.playShuffle();
      const unlocked = getAllUnlockedPlayableCards(nextSave.purchasedSouls);
      const bonusCheckChance = [0, 0.25, 0.5, 1][check.level - 1];
      const gotCheck = Math.random() < bonusCheckChance;
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        const rerolled = next.hand.map((c) => {
          if (CARDS[c.cardId].category === 'status') return c;
          const randomId = unlocked[Math.floor(Math.random() * unlocked.length)];
          return { ...c, cardId: randomId };
        });
        if (gotCheck) {
          rerolled.push({ uid: nextUid('card'), cardId: 'check', level: 1 });
        }
        return {
          ...next,
          hand: rerolled,
          lastEventLog: gotCheck
            ? 'Resetting Shot rerolled your hand and granted a free Check!'
            : 'Resetting Shot rerolled your Deception cards.',
        };
      });
      return;
    }

    if (card.cardId === 'pukey_kiss') {
      sound.playBell();
      const keepChecks = check.level - 1; // 0 / 1 / 2 / 3
      setDuel((prev) => {
        const next = consumePlayedCard(prev, card.uid);
        return {
          ...next,
          phase: 'glass_select',
          pukeyKissActive: true,
          pukeyKissLevel: check.level,
          pukeyKissUsedThisMatch: true,
          pukeyKissPendingChecks: keepChecks,
          mood: 'drunk',
          lastEventLog: `Pukey Kiss armed! All Intox you drink this turn transfers to ${nextSave.characterName}.`,
        };
      });
    }
  };

  const finalizeAfterPlayerGlasses = useCallback(
    (
      workingDuel: DuelState,
      workingSave: PersistentSave,
      drawnDrinkIds: GlassState['drinkId'][],
    ) => {
      // Check if player hit Self-Pollution before opponent even drinks
      if (workingDuel.playerMaxIntox <= 0) {
        const res = resolveTurnAfterDrinks(workingDuel, workingSave, drawnDrinkIds);
        setSave(res.save);
        setDuel(res.duel);
        sound.playLoss();
        return;
      }

      // Opponent picks 1 glass (or 2 if Bell of Confusion succeeded)
      const opponentPicks = workingDuel.bellActive ? 2 : 1;
      setDuel({
        ...workingDuel,
        phase: 'resolving',
        lastEventLog: `${workingSave.characterName} reaches for ${opponentPicks === 2 ? 'two glasses' : 'a glass'}...`,
      });

      schedule(() => {
        let nextDuel = { ...workingDuel };
        const nextGlasses = [...nextDuel.glasses];
        let opponentTotalDelta = 0;

        for (let p = 0; p < opponentPicks; p++) {
          const remainingIndexes = nextGlasses
            .map((g, i) => (!g.smashed && g.takenBy === 'none' ? i : -1))
            .filter((i) => i >= 0);
          if (remainingIndexes.length === 0) break;
          const chosenIdx = remainingIndexes[Math.floor(Math.random() * remainingIndexes.length)];
          const glass = { ...nextGlasses[chosenIdx], revealed: true, takenBy: 'opponent' as const };
          nextGlasses[chosenIdx] = glass;

          const eff = getEffectiveGlassAbv(glass, nextDuel.activeRules);
          const applied = nextDuel.activeRules.includes('demons_decree') ? -eff : eff;
          opponentTotalDelta += applied;
          nextDuel.opponentDrankAbvThisTurn += eff;
          nextDuel.glassesDrunkByOpponent += 1;
          nextDuel.glassesTowardRule += nextDuel.activeRules.includes('double') ? 2 : 1;
        }

        nextDuel.glasses = nextGlasses;
        nextDuel.opponentIntox = Math.max(0, nextDuel.opponentIntox + opponentTotalDelta);
        nextDuel.moodShakeKey += 1;
        nextDuel.mood = computeMood(nextDuel.opponentIntox, nextDuel.opponentMaxIntox, 'none');

        if (opponentTotalDelta >= 8) {
          sound.playSip(true);
          nextDuel.dialogue = pickRandomLine(DIALOGUE_LINES.opponentDrinkHeavy);
        } else {
          sound.playClink();
        }

        nextDuel.lastEventLog = `${workingSave.characterName} drank ${opponentTotalDelta >= 0 ? `+${opponentTotalDelta}` : opponentTotalDelta} ABV.`;

        const resolved = resolveTurnAfterDrinks(nextDuel, workingSave, drawnDrinkIds);
        if (resolved.duel.outcome === 'win' || resolved.duel.outcome === 'overkill') {
          sound.playWin(resolved.duel.outcome === 'overkill');
        } else if (resolved.duel.outcome === 'loss' || resolved.duel.outcome === 'loss_overkill') {
          sound.playLoss();
        }
        setSave(resolved.save);
        setDuel(resolved.duel);
      }, 650);
    },
    [schedule],
  );

  const handleGlassClick = (glassIndex: number) => {
    const glass = duel.glasses[glassIndex];
    if (!glass || glass.smashed || glass.takenBy !== 'none') return;

    // TARGETING MODE (card effect)
    if (duel.phase === 'targeting' && duel.pendingCardUid) {
      const card = duel.hand.find((c) => c.uid === duel.pendingCardUid);
      if (!card) return;
      const check = canPlayCard(card, { ...duel, phase: 'card_play' }, save);
      const level = check.level;

      if (card.cardId === 'check') {
        sound.playCard();
        const extraChance = [0, 0.3, 0.6, 0.9][level - 1];
        const nextGlasses = duel.glasses.map((g, idx) =>
          idx === glassIndex ? { ...g, revealed: true } : g,
        );
        let extraRevealed = false;
        if (Math.random() < extraChance) {
          const hiddenOther = nextGlasses
            .map((g, i) => (!g.revealed && !g.smashed && g.takenBy === 'none' ? i : -1))
            .filter((i) => i >= 0);
          if (hiddenOther.length > 0) {
            const pick = hiddenOther[Math.floor(Math.random() * hiddenOther.length)];
            nextGlasses[pick] = { ...nextGlasses[pick], revealed: true };
            extraRevealed = true;
          }
        }
        setDuel((prev) => ({
          ...consumePlayedCard(prev, card.uid),
          glasses: nextGlasses,
          phase: 'card_play',
          lastEventLog: extraRevealed
            ? `Check Lv.${level} revealed 2 glasses!`
            : `Check Lv.${level} revealed ${DRINKS[glass.drinkId].name}.`,
        }));
        return;
      }

      if (card.cardId === 'demons_blessing') {
        sound.playBell();
        const factor = level + 1; // ×2 / ×3 / ×4 / ×5
        const nextGlasses = duel.glasses.map((g, idx) => {
          if (idx !== glassIndex) return g;
          const nextMult = Math.min(99, g.multiplier * factor);
          return { ...g, multiplier: nextMult };
        });
        const newEff = getEffectiveGlassAbv(nextGlasses[glassIndex], duel.activeRules);
        setSave((prev) => ({
          ...prev,
          bestGlassAbv: Math.max(prev.bestGlassAbv, newEff),
        }));
        setDuel((prev) => ({
          ...consumePlayedCard(prev, card.uid),
          glasses: nextGlasses,
          phase: 'card_play',
          lastEventLog: `Demon's Blessing Lv.${level} multiplied glass ×${factor}!`,
        }));
        return;
      }

      if (card.cardId === 'heaven_or_hell') {
        sound.playCard();
        setDuel((prev) => ({
          ...prev,
          phase: 'coin_flip',
          pendingCoinGlassId: glass.id,
          pendingCoinLevel: level,
        }));
        return;
      }

      if (card.cardId === 'breakthrough') {
        sound.playSmash();
        const bonusChecks =
          level === 4 ? 2 : level === 3 ? 1 : level === 2 ? (Math.random() < 0.5 ? 1 : 0) : 0;
        const nextGlasses = duel.glasses.map((g, idx) =>
          idx === glassIndex ? { ...g, smashed: true, revealed: true } : g,
        );
        const workingDuel: DuelState = {
          ...consumePlayedCard(duel, card.uid),
          glasses: nextGlasses,
          breakthroughSkipped: true,
          breakthroughPendingChecks: duel.breakthroughPendingChecks + bonusChecks,
          lastEventLog: `Smashed a glass! Skipping drink${bonusChecks > 0 ? ` (+${bonusChecks} Check next draw)` : ''}.`,
        };
        finalizeAfterPlayerGlasses(workingDuel, save, []);
        return;
      }
      return;
    }

    // GLASS SELECTION (drinking — also allow clicking a glass directly during card_play)
    if (duel.phase !== 'glass_select' && duel.phase !== 'card_play') return;

    // Self-Pollution instant check when Max <= 0
    if (duel.playerMaxIntox <= 0) {
      const nextGlasses = duel.glasses.map((g, i) =>
        i === glassIndex ? { ...g, revealed: true, takenBy: 'player' as const } : g,
      );
      const working = { ...duel, glasses: nextGlasses };
      const res = resolveTurnAfterDrinks(working, save, [glass.drinkId]);
      setSave(res.save);
      setDuel(res.duel);
      sound.playLoss();
      return;
    }

    const effAbv = getEffectiveGlassAbv(glass, duel.activeRules);
    const { liverReduction, badBuzzIncrease } = getStatusModifierPerGlass(duel.hand);
    const modifiedAbv = clampAbv(effAbv - liverReduction + badBuzzIncrease);

    sound.playSip(modifiedAbv >= 8);

    const nextGlasses = duel.glasses.map((g, i) =>
      i === glassIndex ? { ...g, revealed: true, takenBy: 'player' as const } : g,
    );

    const nextSaveBase: PersistentSave = {
      ...save,
      xp: save.xp + Math.max(0, modifiedAbv),
      bestGlassAbv: Math.max(save.bestGlassAbv, Math.abs(effAbv)),
    };

    const nextDuelBase: DuelState = {
      ...duel,
      glasses: nextGlasses,
      glassesDrunkByPlayer: duel.glassesDrunkByPlayer + 1,
      playerDrankAbvThisTurn: duel.playerDrankAbvThisTurn + modifiedAbv,
      xpEarnedThisDuel: duel.xpEarnedThisDuel + Math.max(0, modifiedAbv),
    };

    // Double-Fist requires picking a second glass
    if (duel.doubleFistActive && duel.doubleFistPicksLeft > 1) {
      const remaining = nextGlasses.filter((g) => !g.smashed && g.takenBy === 'none').length;
      if (remaining > 0) {
        setSave(nextSaveBase);
        setDuel({
          ...nextDuelBase,
          doubleFistPicksLeft: 1,
          doubleFistAccumAbv: modifiedAbv,
          lastEventLog: `Drank ${DRINKS[glass.drinkId].name} (${modifiedAbv >= 0 ? `+${modifiedAbv}` : modifiedAbv}). Pick 1 more glass!`,
        });
        return;
      }
    }

    // Apply total ABV from this turn (including Double-Fist halving or Pukey Kiss reflection!)
    let totalAbv = duel.doubleFistActive ? duel.doubleFistAccumAbv + modifiedAbv : modifiedAbv;
    let extraNote = '';

    if (duel.doubleFistActive && duel.doubleFistLevel > 1) {
      const halveChance = [0, 0.1, 0.25, 0.5][duel.doubleFistLevel - 1];
      if (Math.random() < halveChance) {
        totalAbv = Math.round(totalAbv / 2);
        extraNote = ' Double-Fist halved the ABV!';
      }
    }

    if (duel.pukeyKissActive) {
      nextDuelBase.opponentIntox = Math.max(0, nextDuelBase.opponentIntox + totalAbv);
      nextDuelBase.moodShakeKey += 1;
      extraNote = ` Pukey Kiss transferred ${totalAbv >= 0 ? `+${totalAbv}` : totalAbv} ABV to ${save.characterName}!`;
    } else {
      nextDuelBase.playerIntox = Math.max(0, nextDuelBase.playerIntox + totalAbv);
      nextDuelBase.dialogue = pickRandomLine(
        totalAbv >= 6 ? DIALOGUE_LINES.playerDrinkHeavy : DIALOGUE_LINES.playerDrinkSafe,
      );
    }

    const drawnDrinks = duel.doubleFistActive
      ? nextGlasses.filter((g) => g.takenBy === 'player').map((g) => g.drinkId)
      : [glass.drinkId];

    nextDuelBase.lastEventLog = `You drank ${DRINKS[glass.drinkId].name} (${modifiedAbv >= 0 ? `+${modifiedAbv}` : modifiedAbv} ABV).${extraNote}`;
    setSave(syncCandlesOnLevelUp(nextSaveBase));
    finalizeAfterPlayerGlasses(nextDuelBase, syncCandlesOnLevelUp(nextSaveBase), drawnDrinks);
  };

  const handleCoinResolve = (result: 'water' | 'hellspirytus') => {
    const targetId = duel.pendingCoinGlassId;
    const cardUid = duel.pendingCardUid;
    if (!targetId || !cardUid) return;
    sound.playCoin();
    const newAbv = result === 'water' ? -3 : 9;
    const nextGlasses = duel.glasses.map((g) =>
      g.id === targetId
        ? { ...g, drinkId: result, baseAbv: newAbv, revealed: true, coinConverted: true }
        : g,
    );
    setDuel((prev) => ({
      ...consumePlayedCard(prev, cardUid),
      glasses: nextGlasses,
      pendingCoinGlassId: null,
      phase: 'card_play',
      lastEventLog: `Heaven or Hell turned the glass into ${DRINKS[result].name} (${newAbv > 0 ? `+${newAbv}` : newAbv} ABV)!`,
    }));
  };

  const handleDiscardCard = (card: CardInstance) => {
    if (duel.phase !== 'discard') return;
    sound.playCoin();
    const coinMult = getCoinMultiplier(save, duel.activeRules);
    const earned = DISCARD_COIN_VALUE * coinMult;
    const nextSave = { ...save, coins: clampCoins(save.coins + earned) };
    const nextHand = duel.hand.filter((c) => c.uid !== card.uid);
    const remaining = duel.pendingDiscardsNeeded - 1;
    setSave(nextSave);
    if (remaining <= 0) {
      setDuel(
        startNextTurnAfterDiscard(
          { ...duel, hand: nextHand, coinsEarnedThisDuel: duel.coinsEarnedThisDuel + earned },
          nextSave,
        ),
      );
    } else {
      setDuel((prev) => ({
        ...prev,
        hand: nextHand,
        pendingDiscardsNeeded: remaining,
        coinsEarnedThisDuel: prev.coinsEarnedThisDuel + earned,
        lastEventLog: `Discarded ${CARDS[card.cardId].name} (+${earned} coins). Discard ${remaining} more.`,
      }));
    }
  };

  const handleRoundEndContinue = () => {
    if (duel.outcome === 'self_pollution') {
      triggerEnding('self_pollution');
      return;
    }

    if (duel.outcome === 'win' || duel.outcome === 'overkill') {
      setExploreNotice(
        duel.outcome === 'overkill'
          ? `Overkill victory! ${save.characterName}'s private room is open in the bar.`
          : `Victory! You earned +${duel.coinsEarnedThisDuel} coins this match.`,
      );
      setScreen('explore_bar');
      return;
    }

    // Loss
    if (save.candles <= 0) {
      triggerEnding('perdition');
      return;
    }
    const nextSave = { ...save, candles: Math.max(0, save.candles - 1) };
    setSave(nextSave);
    setExploreNotice(
      nextSave.lastLossWasOverkill
        ? 'You blacked out from Overkill and lost 1 Candle. The stairwell back looks dangerously steep.'
        : `You lost 1 Candle (${nextSave.candles} remaining) and woke up in the restroom.`,
    );
    setScreen('explore_restroom');
  };

  // Exploration actions
  const handleBuySoul = (soulId: string) => {
    const res = purchaseSoul(save, soulId);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    sound.playCoin();
    setSave(res.save);
    setExploreNotice(res.message);
  };

  const handleInspectPainting = (loc: 'bar' | 'restroom' | 'private_room') => {
    const lore = PAINTING_LORE[loc];
    const nextInspected = save.paintingsInspected.includes(loc)
      ? save.paintingsInspected
      : [...save.paintingsInspected, loc];
    const nextSave = { ...save, paintingsInspected: nextInspected };
    setSave(nextSave);
    setExploreNotice(`${lore.title}: ${lore.text}`);
    if (nextInspected.length >= 3) {
      schedule(() => triggerEnding('pandoras_box', nextSave), 650);
    }
  };

  const handleFindBunny = () => {
    if (save.blackBunnyFound) return;
    sound.playCoin();
    setSave((prev) => ({
      ...prev,
      blackBunnyFound: true,
      coins: clampCoins(prev.coins + 50),
    }));
    setExploreNotice('You found the hidden Black Bunny under a stool! (+50 coins & a faded note: "She still keeps the silver key behind the glass.")');
  };

  const handleClaimMirrorKey = (key: 'silver' | 'golden') => {
    sound.playBell();
    if (key === 'silver') {
      const nextSave: PersistentSave = {
        ...save,
        hasSilverKey: true,
        purchasedSouls: save.purchasedSouls.includes('silver_soul')
          ? save.purchasedSouls
          : [...save.purchasedSouls, 'silver_soul'],
        storyLevel: save.storyLevel === 1 ? 2 : save.storyLevel,
        storyWinsAtCurrentLevel: 0,
      };
      setSave(nextSave);
      setExploreNotice('The mirror yields the Silver Soul & Silver Key! Advancing to Story Level 2 (+20 opponent scaling).');
    } else {
      const nextSave: PersistentSave = {
        ...save,
        hasGoldenKey: true,
        purchasedSouls: save.purchasedSouls.includes('golden_soul')
          ? save.purchasedSouls
          : [...save.purchasedSouls, 'golden_soul'],
        storyLevel: save.storyLevel === 2 ? 3 : save.storyLevel,
        storyWinsAtCurrentLevel: 0,
      };
      setSave(nextSave);
      setExploreNotice('The mirror yields the Golden Soul & Golden Key! Advancing to Story Level 3 (+30 opponent scaling, 2 rules at once).');
    }
  };

  const handleVisitPrivateRoom = () => {
    sound.playBell();
    const visits = save.privateRoomVisits + 1;
    const nextSave: PersistentSave = {
      ...save,
      privateRoomVisits: visits,
      nightInRoomCount: save.nightInRoomCount + 1,
      overkillAvailableForRoom: false,
    };
    setSave(nextSave);
    if (nextSave.storyLevel >= 3 && visits >= 3) {
      triggerEnding('lussuria', nextSave);
      return;
    }
    setExploreNotice(`Night ${visits} in the private room complete. Lustful Soul I is now unlocked at the Soul Counter!`);
  };

  const handleStoryDoorChoice = (choice: 'open_door' | 'close_hell') => {
    const cursedCount = countCursedSouls(save.purchasedSouls);
    if (choice === 'open_door') {
      if (cursedCount >= 3) {
        triggerEnding('im_in');
      } else if (save.hasSilverKey && save.hasGoldenKey) {
        triggerEnding('riveder_le_stelle');
      } else {
        setExploreNotice('The arched door stays locked. You need both the Silver and Golden Keys—or all 3 Cursed Souls.');
      }
    } else {
      setSave((prev) => ({ ...prev, level3DoorChoice: 'close_hell' }));
      setFlashbackOpen(true);
    }
  };

  const handleNextDuelFromExplore = () => {
    if (save.storyLevel === 4 && save.storyWinsAtCurrentLevel >= 3) {
      setScreen('final_glass');
      return;
    }
    // Auto-advance Story 1->2 or 2->3 if mirror keys aren't blocked, or just launch next duel
    startFreshDuel();
  };

  const playerLevel = getPlayerLevel(save.xp);
  const xpInfo = getXpProgress(save.xp);
  const maxHand = getBaseHandSize(playerLevel);
  const maxCandles = getMaxCandlesForLevel(playerLevel);
  const changeCost = getChangeGlassCost(duel, save);
  const playerIntoxPct = Math.min(100, Math.max(0, (duel.playerIntox / Math.max(1, duel.playerMaxIntox)) * 100));
  const playerGhostPct = Math.min(100, Math.max(playerIntoxPct, (duel.playerGhostIntox / Math.max(1, duel.playerMaxIntox)) * 100));

  const storyLabel =
    save.storyLevel === 5
      ? `99 Showdowns · Round ${save.showdownRound}`
      : `Story Level ${save.storyLevel}`;

  // FINAL GLASS CLIMAX (Level 4 victory)
  if (screen === 'final_glass') {
    return (
      <main className="min-h-screen w-full flex items-center justify-center p-6 bg-[#090609]">
        <div className="w-full max-w-lg rounded-xl bg-[#140b11] border border-[#f472b6]/50 p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-6">
          <h1 className="font-display text-3xl font-bold text-[#fbcfe8]">The Final Glass</h1>
          <p className="text-sm text-[#f1dce8] leading-relaxed">
            Two crystal coupes rest beneath the last flickering chandelier.{' '}
            {save.hasGoddessFragment
              ? 'The Goddess Fragment warms in your palm.'
              : 'You reached the end without the Goddess Fragment.'}
          </p>
          <div className="flex flex-col gap-3">
            {save.hasGoddessFragment && (
              <button
                type="button"
                onClick={() => triggerEnding('goddess_regained')}
                className="w-full py-3 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
              >
                Drink with the Goddess Fragment (True End)
              </button>
            )}
            <button
              type="button"
              onClick={() => triggerEnding('paradise_lost')}
              className="w-full py-3 rounded-lg bg-[#281522] border border-[#f472b6]/45 text-[#fbcfe8] font-semibold text-sm hover:bg-[#3d1e32] cursor-pointer"
            >
              Keep Toasting (Paradise Lost & Unlock 99 Showdowns)
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ENDING SCREEN
  if (screen === 'ending' && activeEnding && endingSnapshot) {
    return (
      <EndingModal
        ending={ENDINGS[activeEnding]}
        snapshot={endingSnapshot}
        onPlayAgain={() => {
          setActiveEnding(null);
          startFreshDuel();
        }}
        onEnterEndless={() => {
          const endlessSave: PersistentSave = {
            ...save,
            storyLevel: 5,
            showdownRound: 1,
          };
          setSave(endlessSave);
          setActiveEnding(null);
          startFreshDuel(endlessSave);
        }}
        onTitle={() => {
          setActiveEnding(null);
          setScreen('title');
        }}
      />
    );
  }

  // TITLE SCREEN
  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          onStart={() => startFreshDuel()}
          onNewGame={handleRequestNewGame}
          onOpenGifStudio={() => setGifStudioOpen(true)}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenSaveData={() => setSaveDataOpen(true)}
          characterName={save.characterName}
          gifAssets={gifAssets}
          hasProgress={hasSavedProgress || hasActiveRunProgress}
          playerLevel={playerLevel}
          coins={save.coins}
          endingsCount={save.unlockedEndings.length}
        />
        <GifCustomizerModal
          open={gifStudioOpen}
          onClose={() => setGifStudioOpen(false)}
          gifAssets={gifAssets}
          characterName={save.characterName}
          characterTagline={save.characterTagline}
          onUpdateIdentity={(name, tagline) =>
            setSave((prev) => ({ ...prev, characterName: name, characterTagline: tagline }))
          }
          onUploadSlot={handleUploadSlot}
          onClearSlot={handleClearSlot}
          onResetAllGifs={handleResetAllGifs}
        />
        <ArchiveDrawer
          open={archiveOpen}
          onClose={() => setArchiveOpen(false)}
          save={save}
          onResetSave={() => {
            const fresh = createInitialSave();
            setSave(fresh);
            setDuel(createInitialDuel(fresh));
            showToast('Save reset.');
          }}
        />
        <SaveDataModal
          open={saveDataOpen}
          onClose={() => setSaveDataOpen(false)}
          autoSaveEnabled={autoSaveEnabled}
          onToggleAutoSave={setAutoSaveEnabled}
          lastAutoSavedAt={lastAutoSavedAt}
          manualSlot={manualSlot}
          backupSlot={backupSlot}
          onSaveManual={handleSaveManual}
          onLoadManual={handleLoadManual}
          onCreateBackup={handleCreateBackup}
          onRestoreBackup={handleRestoreBackup}
          onExportRef={handleExportRef}
          onImportRefFile={handleImportRefFile}
        />
        <ConfirmNewGameModal
          open={confirmNewGameOpen}
          playerLevel={playerLevel}
          coins={save.coins}
          storyLevel={save.storyLevel}
          endingsCount={save.unlockedEndings.length}
          onConfirm={handleConfirmNewGame}
          onCancel={() => setConfirmNewGameOpen(false)}
        />
      </>
    );
  }

  // EXPLORATION SCREENS (BAR / RESTROOM)
  if (screen === 'explore_bar' || screen === 'explore_restroom') {
    return (
      <>
        <ExplorationView
          mode={screen === 'explore_bar' ? 'bar' : 'restroom'}
          save={save}
          onBuySoul={handleBuySoul}
          onInspectPainting={handleInspectPainting}
          onFindBunny={handleFindBunny}
          onClaimMirrorKey={handleClaimMirrorKey}
          onVisitPrivateRoom={handleVisitPrivateRoom}
          onTriggerEnding={(id) => triggerEnding(id)}
          onStoryDoorChoice={handleStoryDoorChoice}
          onNextDuel={handleNextDuelFromExplore}
          onOpenGifStudio={() => setGifStudioOpen(true)}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenSaveData={() => setSaveDataOpen(true)}
          onQuitToMenu={handleQuitToMenu}
          eventNotice={exploreNotice}
        />
        {flashbackOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Flashback choice"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/85"
          >
            <div className="w-full max-w-md rounded-xl bg-[#140b11] border border-[#f472b6]/50 p-6 text-center space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#fdf2f8]">
                The Flashback
              </h2>
              <p className="text-sm text-[#ebd5e2] leading-relaxed">
                Glass shatters into memory. Closing Hell means remembering why you drank to forget.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!save.hasGoddessFragment) {
                      triggerEnding('hell_within_you');
                    } else {
                      const nextSave: PersistentSave = {
                        ...save,
                        storyLevel: 4,
                        storyWinsAtCurrentLevel: 0,
                      };
                      setSave(nextSave);
                      setFlashbackOpen(false);
                      setExploreNotice('You swallowed the pain of reality. Story Level 4 unlocked (+40 opponent scaling)!');
                    }
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#f472b6] text-[#0d080c] font-semibold text-sm hover:bg-[#fbcfe8] cursor-pointer"
                >
                  Swallow the pain of reality
                </button>
                <button
                  type="button"
                  onClick={() => triggerEnding('hell_within_you')}
                  className="w-full py-2.5 rounded-lg border border-[#db2777]/50 text-[#ff99c8] font-medium text-sm hover:bg-[#311423] cursor-pointer"
                >
                  Fear the pain of reality
                </button>
              </div>
            </div>
          </div>
        )}
        <GifCustomizerModal
          open={gifStudioOpen}
          onClose={() => setGifStudioOpen(false)}
          gifAssets={gifAssets}
          characterName={save.characterName}
          characterTagline={save.characterTagline}
          onUpdateIdentity={(name, tagline) =>
            setSave((prev) => ({ ...prev, characterName: name, characterTagline: tagline }))
          }
          onUploadSlot={handleUploadSlot}
          onClearSlot={handleClearSlot}
          onResetAllGifs={handleResetAllGifs}
        />
        <ArchiveDrawer
          open={archiveOpen}
          onClose={() => setArchiveOpen(false)}
          save={save}
          onResetSave={() => {
            const fresh = createInitialSave();
            setSave(fresh);
            setDuel(createInitialDuel(fresh));
            showToast('Save reset.');
          }}
        />
        <SaveDataModal
          open={saveDataOpen}
          onClose={() => setSaveDataOpen(false)}
          autoSaveEnabled={autoSaveEnabled}
          onToggleAutoSave={setAutoSaveEnabled}
          lastAutoSavedAt={lastAutoSavedAt}
          manualSlot={manualSlot}
          backupSlot={backupSlot}
          onSaveManual={handleSaveManual}
          onLoadManual={handleLoadManual}
          onCreateBackup={handleCreateBackup}
          onRestoreBackup={handleRestoreBackup}
          onExportRef={handleExportRef}
          onImportRefFile={handleImportRefFile}
        />
        <ConfirmNewGameModal
          open={confirmNewGameOpen}
          playerLevel={playerLevel}
          coins={save.coins}
          storyLevel={save.storyLevel}
          endingsCount={save.unlockedEndings.length}
          onConfirm={handleConfirmNewGame}
          onCancel={() => setConfirmNewGameOpen(false)}
        />
      </>
    );
  }

  // ACTIVE DUEL SCREEN
  const glassesSelectable =
    duel.phase === 'glass_select' || duel.phase === 'card_play' || duel.phase === 'targeting';

  return (
    <div className="min-h-screen w-full bg-[#090609] text-[#fdf2f8] flex flex-col">
      {/* Compact Game Shell Top Strip (non-website HUD) */}
      <div className="w-full border-b border-[#f472b6]/20 bg-[#10090e] px-4 sm:px-6 py-2.5">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-base font-bold text-[#fbcfe8] whitespace-nowrap">
              Drunken Gif Reflux
            </span>
            <span className="hidden sm:inline text-xs text-[#c4a3b6] font-mono-num whitespace-nowrap">
              Turn {duel.turn} · {storyLabel}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2 font-mono-num text-xs">
              <span className="text-[#c4a3b6]">Coins</span>
              <span className="text-sm font-bold text-[#fbcfe8]">{save.coins}</span>
            </div>
            <div className="hidden md:flex items-center gap-2 font-mono-num text-xs">
              <span className="text-[#c4a3b6]">Lv.{playerLevel}</span>
              <div className="w-16 h-1.5 rounded-full bg-[#281522] overflow-hidden">
                <div
                  className="h-full bg-[#f472b6]"
                  style={{ width: `${Math.round(xpInfo.ratio * 100)}%` }}
                />
              </div>
            </div>
            <CandlePips current={save.candles} maxUnlocked={maxCandles} />

            {/* Compact utility icon buttons */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSaveDataOpen(true);
                }}
                aria-label="Save & Load Data"
                title="Save, Load & .ref Backup"
                className="p-2 rounded-lg bg-[#20111b] border border-[#f472b6]/25 text-[#fbcfe8] hover:bg-[#33192a] cursor-pointer"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setGifStudioOpen(true);
                }}
                aria-label="Open Character GIF Studio"
                className="p-2 rounded-lg bg-[#20111b] border border-[#f472b6]/25 text-[#fbcfe8] hover:bg-[#33192a] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setArchiveOpen(true);
                }}
                aria-label="Open Cellar Archive"
                className="p-2 rounded-lg bg-[#20111b] border border-[#f472b6]/25 text-[#ebd5e2] hover:bg-[#33192a] cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSave((prev) => ({ ...prev, muted: !prev.muted }));
                }}
                aria-label={save.muted ? 'Unmute audio' : 'Mute audio'}
                className="p-2 rounded-lg bg-[#20111b] border border-[#f472b6]/25 text-[#ebd5e2] hover:bg-[#33192a] cursor-pointer"
              >
                {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPaused((p) => !p);
                }}
                aria-label="Pause game"
                className="p-2 rounded-lg bg-[#20111b] border border-[#f472b6]/25 text-[#ebd5e2] hover:bg-[#33192a] cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleQuitToMenu();
                }}
                aria-label="Quit to Main Menu"
                title="Quit to Main Menu"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#20111b] border border-[#f472b6]/35 text-xs font-medium text-[#fbcfe8] hover:bg-[#33192a] cursor-pointer whitespace-nowrap"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Duel Arena */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col gap-3.5">
        {/* Opponent GIF Character Stage */}
        <CharacterStage
          characterName={save.characterName}
          characterTagline={save.characterTagline}
          mood={duel.mood}
          moodShakeKey={duel.moodShakeKey}
          opponentIntox={duel.opponentIntox}
          opponentMaxIntox={duel.opponentMaxIntox}
          opponentGhostIntox={duel.opponentGhostIntox}
          glassesTowardRule={duel.glassesTowardRule}
          activeRules={duel.activeRules}
          dialogue={duel.dialogue}
          storyLabel={storyLabel}
          gifAssets={gifAssets}
          onOpenGifStudio={() => setGifStudioOpen(true)}
          onQuickDropFile={(file) => void handleUploadSlot('idle', file)}
          onRerollRule={handleRerollRule}
          getRuleCost={(ruleId) => getRuleRerollCost(ruleId, save, duel.activeRules)}
          coins={save.coins}
        />

        {/* Bar Table — 3 Glasses & Pour Controls */}
        <section
          aria-label="Bar table"
          className="rounded-xl bg-[#180d15] border border-[#f472b6]/30 px-4 py-3.5 shadow-[inset_0_2px_20px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
            <div className="min-w-0">
              <div className="font-display text-base font-semibold text-[#fdf2f8]">
                {duel.phase === 'pour' && 'Phase 1 · Inspect & Lock In'}
                {duel.phase === 'shuffling' && 'Shuffling Glasses...'}
                {duel.phase === 'card_play' && 'Phase 2 · Deception or Pick a Glass'}
                {duel.phase === 'targeting' && 'Select a Target Glass'}
                {duel.phase === 'coin_flip' && 'Heaven or Hell'}
                {duel.phase === 'glass_select' &&
                  (duel.doubleFistActive
                    ? `Phase 3 · Double-Fist (${duel.doubleFistPicksLeft} left)`
                    : 'Phase 3 · Pick Your Glass')}
                {duel.phase === 'resolving' && `${save.characterName}'s Turn`}
                {duel.phase === 'discard' && 'Phase 4 · Discard Excess Cards'}
                {duel.phase === 'round_end' && 'Round Complete'}
              </div>
              <p className="text-xs text-[#dfc3d3] mt-0.5">{duel.lastEventLog}</p>
            </div>

            {duel.phase === 'pour' && (
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleChangeGlasses}
                  disabled={save.coins < changeCost}
                  className="px-4 py-2 rounded-lg bg-[#291523] border border-[#f472b6]/40 text-xs font-semibold text-[#fbcfe8] hover:bg-[#3d1e32] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap font-mono-num"
                >
                  Change ({changeCost === 0 ? 'Free' : `${changeCost}g`})
                </button>
                <button
                  type="button"
                  onClick={handleLockIn}
                  className="px-5 py-2 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Lock In
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-7 py-1">
            {duel.glasses.map((glass, idx) => (
              <GlassSvg
                key={glass.id}
                glass={glass}
                index={idx}
                activeRules={duel.activeRules}
                shuffling={duel.phase === 'shuffling'}
                selectable={glassesSelectable}
                targetingMode={duel.phase === 'targeting'}
                onClick={() => handleGlassClick(idx)}
              />
            ))}
          </div>
        </section>

        {/* Player Intoxication Meter Strip */}
        <section
          aria-label="Your intoxication status"
          className="flex items-center gap-4 rounded-xl bg-[#140b11] border border-[#f472b6]/20 px-4 py-2.5"
        >
          <button
            type="button"
            onClick={() => setGifStudioOpen(true)}
            aria-label="Upload your avatar GIF"
            className="shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-[#090609] border border-[#f472b6]/35 flex items-center justify-center hover:border-[#fbcfe8] cursor-pointer"
          >
            {gifAssets.player ? (
              <img
                src={gifAssets.player}
                alt="Your avatar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display text-sm font-bold text-[#fbcfe8]">YOU</span>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#dfc3d3]">
                <span className="font-semibold text-[#fdf2f8]">Your Intoxication</span>
                {duel.pukeyKissActive && (
                  <span className="text-[#ff99c8] font-semibold">· Pukey Kiss Active</span>
                )}
                {duel.doubleFistActive && (
                  <span className="text-[#fbcfe8] font-semibold">· Double-Fist Active</span>
                )}
                {save.hasGoddessFragment && (
                  <span className="text-[#f9a8d4] font-semibold">· Fragment</span>
                )}
              </div>
              <div className="font-mono-num text-lg font-bold text-[#fdf2f8] leading-none">
                {duel.playerIntox}
                <span className="text-xs font-medium text-[#c4a3b6]"> / {duel.playerMaxIntox}</span>
              </div>
            </div>
            <div className="mt-2 relative h-2.5 rounded-full bg-[#090609] overflow-hidden border border-[#f472b6]/20">
              <div
                className="absolute inset-y-0 left-0 bg-[#ff4d94]/35 transition-all duration-500"
                style={{ width: `${playerGhostPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-200"
                style={{
                  width: `${playerIntoxPct}%`,
                  background:
                    playerIntoxPct >= 80
                      ? 'linear-gradient(90deg, #be185d 0%, #ff5ca8 100%)'
                      : 'linear-gradient(90deg, #831843 0%, #f472b6 100%)',
                }}
              />
            </div>
          </div>
        </section>

        {/* Player Drunken Deception Hand */}
        <CardHand
          duel={duel}
          save={save}
          maxHandSize={maxHand}
          onPlayCard={handlePlayCard}
          onDiscardCard={handleDiscardCard}
          onProceedToGlasses={() =>
            setDuel((prev) => ({
              ...prev,
              phase: 'glass_select',
              lastEventLog: 'Pick 1 glass to drink.',
            }))
          }
          onCancelTarget={() =>
            setDuel((prev) => ({
              ...prev,
              phase: 'card_play',
              pendingCardUid: null,
              lastEventLog: 'Cancelled card targeting.',
            }))
          }
        />
      </main>

      {/* Lightweight Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-lg bg-[#281522] border border-[#f472b6]/50 text-xs font-medium text-[#fdf2f8] shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
        >
          {toast}
        </div>
      )}

      {/* Overlays & Modals */}
      <CoinFlipOverlay
        open={duel.phase === 'coin_flip'}
        cardLevel={duel.pendingCoinLevel}
        onResolve={handleCoinResolve}
      />

      <PauseModal
        open={paused}
        onResume={() => setPaused(false)}
        onRestart={() => startFreshDuel()}
        onNewGame={handleRequestNewGame}
        onTitle={handleQuitToMenu}
        onOpenGifStudio={() => setGifStudioOpen(true)}
        onOpenSaveData={() => setSaveDataOpen(true)}
      />

      <RoundEndModal
        duel={duel}
        characterName={save.characterName}
        candlesLeft={save.candles}
        onContinue={handleRoundEndContinue}
        onRematch={() => startFreshDuel()}
      />

      <GifCustomizerModal
        open={gifStudioOpen}
        onClose={() => setGifStudioOpen(false)}
        gifAssets={gifAssets}
        characterName={save.characterName}
        characterTagline={save.characterTagline}
        onUpdateIdentity={(name, tagline) =>
          setSave((prev) => ({ ...prev, characterName: name, characterTagline: tagline }))
        }
        onUploadSlot={handleUploadSlot}
        onClearSlot={handleClearSlot}
        onResetAllGifs={handleResetAllGifs}
      />

      <ArchiveDrawer
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        save={save}
        onResetSave={() => {
          const fresh = createInitialSave();
          setSave(fresh);
          setDuel(createInitialDuel(fresh));
          showToast('Save reset.');
        }}
      />

      <SaveDataModal
        open={saveDataOpen}
        onClose={() => setSaveDataOpen(false)}
        autoSaveEnabled={autoSaveEnabled}
        onToggleAutoSave={setAutoSaveEnabled}
        lastAutoSavedAt={lastAutoSavedAt}
        manualSlot={manualSlot}
        backupSlot={backupSlot}
        onSaveManual={handleSaveManual}
        onLoadManual={handleLoadManual}
        onCreateBackup={handleCreateBackup}
        onRestoreBackup={handleRestoreBackup}
        onExportRef={handleExportRef}
        onImportRefFile={handleImportRefFile}
      />

      <ConfirmNewGameModal
        open={confirmNewGameOpen}
        playerLevel={playerLevel}
        coins={save.coins}
        storyLevel={save.storyLevel}
        endingsCount={save.unlockedEndings.length}
        onConfirm={handleConfirmNewGame}
        onCancel={() => setConfirmNewGameOpen(false)}
      />
    </div>
  );
}
