import {
  ALL_SOULS,
  CARDS,
  DIALOGUE_LINES,
  DRINKS,
  RULES,
  RULE_LIST,
  SINS_META,
  STANDARD_POOL_CARDS,
} from './data';
import type {
  CardId,
  CardInstance,
  CharacterMood,
  DrinkId,
  DuelState,
  EndingId,
  GlassState,
  PersistentSave,
  RuleId,
  SinName,
} from './types';

export const SAVE_VERSION = 1;
export const MAX_COINS = 999;
export const MAX_LEVEL = 20;
export const MIN_ABV = -99;
export const MAX_ABV = 99;
export const BASE_REROLL_COST = 15;
export const DISCARD_COIN_VALUE = 15;
export const TRICK_TAX_COST = 100;

let uidCounter = 1;
export function nextUid(prefix = 'id'): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.floor(Math.random() * 10000)}`;
}

export function clampAbv(value: number): number {
  return Math.max(MIN_ABV, Math.min(MAX_ABV, Math.round(value)));
}

export function clampCoins(value: number): number {
  return Math.max(0, Math.min(MAX_COINS, Math.round(value)));
}

// Level curve: Level 1..20 using cumulative XP from drinking intoxication.
// Designed so early levels happen smoothly within a couple rounds while Lv.20 is a meaningful roguelike climb.
export const LEVEL_XP_THRESHOLDS: number[] = (() => {
  const arr = [0];
  let total = 0;
  for (let lv = 2; lv <= MAX_LEVEL; lv++) {
    total += 12 + (lv - 2) * 8;
    arr.push(total);
  }
  return arr;
})();

export function getPlayerLevel(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;
  for (let i = 0; i < LEVEL_XP_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_XP_THRESHOLDS[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return Math.min(MAX_LEVEL, level);
}

export function getXpProgress(xp: number): { level: number; current: number; needed: number; ratio: number } {
  const level = getPlayerLevel(xp);
  if (level >= MAX_LEVEL) {
    return { level, current: xp, needed: xp, ratio: 1 };
  }
  const base = LEVEL_XP_THRESHOLDS[level - 1];
  const next = LEVEL_XP_THRESHOLDS[level];
  const current = Math.max(0, xp - base);
  const needed = Math.max(1, next - base);
  return { level, current, needed, ratio: Math.min(1, current / needed) };
}

export function getBaseMaxIntox(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, level));
  return 14 + clamped; // Lv.1 = 15, Lv.20 = 34
}

export function getBaseHandSize(level: number): number {
  if (level >= 15) return 4;
  if (level >= 6) return 3;
  return 2;
}

export function getMaxCandlesForLevel(level: number): number {
  if (level >= 10) return 3;
  if (level >= 6) return 2;
  if (level >= 3) return 1;
  return 0;
}

export function getOpponentScalingBonus(storyLevel: 1 | 2 | 3 | 4 | 5, showdownRound = 1): number {
  switch (storyLevel) {
    case 1:
      return 10;
    case 2:
      return 20;
    case 3:
      return 30;
    case 4:
      return 40;
    case 5:
      return showdownRound <= 10 ? 50 : 60;
  }
}

export function countCursedSouls(purchasedSouls: string[]): number {
  let n = 0;
  for (let t = 1; t <= 3; t++) {
    if (purchasedSouls.includes(`cursed_${t}`)) n++;
  }
  return n;
}

export function getCursedSoulMaxBonus(purchasedSouls: string[]): number {
  let bonus = 0;
  if (purchasedSouls.includes('cursed_1')) bonus += 5;
  if (purchasedSouls.includes('cursed_2')) bonus += 8;
  if (purchasedSouls.includes('cursed_3')) bonus += 12;
  return bonus;
}

export function getVirtueSoulMaxBonus(purchasedSouls: string[]): number {
  return purchasedSouls.filter((id) => id.startsWith('virtue_')).length * 5;
}

export function getFreeChangesPerTurn(save: PersistentSave): number {
  let count = 1 + countCursedSouls(save.purchasedSouls);
  if (save.activeSingleRoundSouls.includes('intolerants_soul')) {
    count += 1;
  }
  return count;
}

export function getCoinMultiplier(save: PersistentSave, activeRules: RuleId[]): number {
  let mult = 1;
  if (save.activeSingleRoundSouls.includes('misers_soul')) mult *= 2;
  if (activeRules.includes('double')) mult *= 2;
  if (activeRules.includes('triple')) mult *= 3;
  return mult;
}

export function getRuleAbvMultiplier(activeRules: RuleId[]): number {
  let mult = 1;
  if (activeRules.includes('double')) mult *= 2;
  if (activeRules.includes('triple')) mult *= 3;
  return mult;
}

export function getEffectiveGlassAbv(glass: GlassState, activeRules: RuleId[]): number {
  if (glass.smashed) return 0;
  const raw = glass.baseAbv * glass.multiplier * getRuleAbvMultiplier(activeRules);
  return clampAbv(raw);
}

export function getEffectivePlayerMaxIntox(save: PersistentSave): number {
  const level = getPlayerLevel(save.xp);
  let max = getBaseMaxIntox(level);
  max += getVirtueSoulMaxBonus(save.purchasedSouls);
  max += getCursedSoulMaxBonus(save.purchasedSouls);
  if (save.activeSingleRoundSouls.includes('drunkards_soul')) {
    max += 6;
  }
  return max;
}

export function getEffectiveOpponentMaxIntox(save: PersistentSave): number {
  const level = getPlayerLevel(save.xp);
  return getBaseMaxIntox(level) + getOpponentScalingBonus(save.storyLevel, save.showdownRound);
}

export function getMaxUnlockedSinTier(purchasedSouls: string[], sin: SinName): number {
  let max = 0;
  for (let t = 1; t <= 5; t++) {
    if (purchasedSouls.includes(`sin_${sin}_${t}`)) {
      max = t;
    }
  }
  return max;
}

export function getMaxUnlockedLostTier(purchasedSouls: string[]): number {
  let max = 0;
  for (let t = 1; t <= 3; t++) {
    if (purchasedSouls.includes(`lost_${t}`)) {
      max = t;
    }
  }
  return max;
}

export function getMaxCardLevelAllowed(save: PersistentSave, cardId: CardId): 1 | 2 | 3 | 4 {
  const def = CARDS[cardId];
  if (def.category === 'standard') {
    const lost = getMaxUnlockedLostTier(save.purchasedSouls);
    return Math.min(4, 1 + lost) as 1 | 2 | 3 | 4;
  }
  if (def.sinKey) {
    const tier = getMaxUnlockedSinTier(save.purchasedSouls, def.sinKey);
    return Math.max(1, Math.min(4, tier)) as 1 | 2 | 3 | 4;
  }
  return 1;
}

export function getCardRequiredIntox(
  save: PersistentSave,
  duel: Pick<DuelState, 'playerMaxIntox' | 'activeRules'>,
  cardId: CardId,
  level: 1 | 2 | 3 | 4,
): number {
  const def = CARDS[cardId];
  if (def.category === 'status') return 999;

  let req: number;
  if (cardId === 'pukey_kiss') {
    req = Math.max(0, duel.playerMaxIntox - (5 - level)); // Max - 4/3/2/1
  } else {
    req = def.baseReqs[level - 1];
  }

  if (save.activeSingleRoundSouls.includes('blessed_soul')) {
    req -= 3;
  }
  if (duel.activeRules.includes('brain_fog')) {
    req += 20;
  }
  return Math.max(0, req);
}

export function getActiveCardLevel(
  save: PersistentSave,
  duel: Pick<DuelState, 'playerIntox' | 'playerMaxIntox' | 'activeRules'>,
  cardId: CardId,
): 1 | 2 | 3 | 4 {
  const def = CARDS[cardId];
  if (def.category === 'status') return 1;
  const maxAllowed = getMaxCardLevelAllowed(save, cardId);
  let active: 1 | 2 | 3 | 4 = 1;
  for (let lv = 1; lv <= maxAllowed; lv++) {
    const req = getCardRequiredIntox(save, duel, cardId, lv as 1 | 2 | 3 | 4);
    if (duel.playerIntox >= req) {
      active = lv as 1 | 2 | 3 | 4;
    }
  }
  return active;
}

export function getUnlockedSpecialCards(purchasedSouls: string[]): CardId[] {
  const result: CardId[] = [];
  for (const sin of SINS_META) {
    if (purchasedSouls.includes(`sin_${sin.key}_1`)) {
      result.push(sin.card);
    }
  }
  return result;
}

export function getAllUnlockedPlayableCards(purchasedSouls: string[]): CardId[] {
  return [...STANDARD_POOL_CARDS, ...getUnlockedSpecialCards(purchasedSouls)];
}

export function getAvailableDrinkPool(
  save: PersistentSave,
  activeRules: RuleId[],
  opponentIntox: number,
): { drinkId: DrinkId; weight: number; abv: number }[] {
  if (activeRules.includes('armageddon')) {
    return [
      { drinkId: 'water', weight: 1, abv: -3 },
      { drinkId: 'hellspirytus', weight: 1, abv: 9 },
    ];
  }

  const pool: { drinkId: DrinkId; weight: number; abv: number }[] = [
    { drinkId: 'hellmouth', weight: 3, abv: 1 },
    { drinkId: 'hellquila', weight: 3, abv: 5 },
  ];

  // Add unlocked Sin bottles
  for (const sin of SINS_META) {
    if (save.purchasedSouls.includes(`sin_${sin.key}_1`)) {
      const def = DRINKS[sin.bottle];
      const boosted = save.activeSpawnBoostSins.includes(sin.key);
      pool.push({
        drinkId: sin.bottle,
        weight: boosted ? 6 : 2,
        abv: def.baseAbv ?? 1,
      });
    }
  }

  if (activeRules.includes('water_chaser')) {
    pool.push({ drinkId: 'water', weight: 3, abv: -3 });
  }
  if (activeRules.includes('hellspirytus')) {
    pool.push({ drinkId: 'hellspirytus', weight: 3, abv: 9 });
  }
  if (activeRules.includes('astaquila')) {
    pool.push({ drinkId: 'astaquila', weight: 3, abv: Math.max(1, Math.floor(opponentIntox / 2)) });
  }

  if (activeRules.includes('sudden_death')) {
    const filtered = pool.filter((item) => item.abv >= 5);
    return filtered.length > 0 ? filtered : [{ drinkId: 'hellquila', weight: 1, abv: 5 }];
  }

  return pool;
}

export function pickWeightedDrink(
  pool: { drinkId: DrinkId; weight: number; abv: number }[],
  rng: () => number = Math.random,
): { drinkId: DrinkId; abv: number } {
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of pool) {
    roll -= item.weight;
    if (roll <= 0) {
      return { drinkId: item.drinkId, abv: item.abv };
    }
  }
  const last = pool[pool.length - 1];
  return { drinkId: last.drinkId, abv: last.abv };
}

export function pourThreeGlasses(
  save: PersistentSave,
  activeRules: RuleId[],
  opponentIntox: number,
  rng: () => number = Math.random,
): GlassState[] {
  const pool = getAvailableDrinkPool(save, activeRules, opponentIntox);
  return [0, 1, 2].map(() => {
    const pick = pickWeightedDrink(pool, rng);
    return {
      id: nextUid('glass'),
      drinkId: pick.drinkId,
      baseAbv: pick.abv,
      multiplier: 1,
      revealed: true, // Visible during Pour phase
      smashed: false,
      takenBy: 'none',
    };
  });
}

export function getChangeGlassCost(duel: DuelState, save: PersistentSave): number {
  if (duel.freeChangesLeft > 0) return 0;
  const escalation = BASE_REROLL_COST * Math.pow(2, Math.min(3, duel.paidChangesUsed));
  return clampCoins(escalation * getCoinMultiplier(save, duel.activeRules));
}

export function getRuleRerollCost(ruleId: RuleId, save: PersistentSave, activeRules: RuleId[]): number {
  const base = RULES[ruleId].rerollCost;
  const mult = activeRules.includes('triple') ? 3 : activeRules.includes('double') ? 2 : 1;
  const discount = save.activeSingleRoundSouls.includes('misers_soul') ? 1 : 1;
  return base * mult * discount;
}

export function canPlayCard(
  card: CardInstance,
  duel: DuelState,
  save: PersistentSave,
): { ok: boolean; reason: string; level: 1 | 2 | 3 | 4; req: number; tax: number } {
  const def = CARDS[card.cardId];
  if (def.category === 'status') {
    return { ok: false, reason: 'Passive status card', level: card.level, req: 0, tax: 0 };
  }
  if (duel.phase !== 'card_play') {
    return { ok: false, reason: 'Only playable during card phase', level: 1, req: 0, tax: 0 };
  }
  if (duel.activeRules.includes('limit') && duel.limitedCardType && card.cardId !== duel.limitedCardType) {
    return { ok: false, reason: `Limit rule: only ${CARDS[duel.limitedCardType].name} allowed`, level: 1, req: 0, tax: 0 };
  }
  const level = getActiveCardLevel(save, duel, card.cardId);
  const req = getCardRequiredIntox(save, duel, card.cardId, level);
  if (duel.playerIntox < req) {
    return { ok: false, reason: `Needs ${req} Intox (you have ${duel.playerIntox})`, level, req, tax: 0 };
  }
  const tax = duel.activeRules.includes('trick_tax') ? TRICK_TAX_COST : 0;
  if (save.coins < tax) {
    return { ok: false, reason: `Trick Tax requires ${tax} coins`, level, req, tax };
  }
  return { ok: true, reason: '', level, req, tax };
}

export function pickRandomLine(lines: string[], rng: () => number = Math.random): string {
  return lines[Math.floor(rng() * lines.length)] ?? lines[0];
}

export function computeMood(
  opponentIntox: number,
  opponentMaxIntox: number,
  outcome: DuelState['outcome'],
): CharacterMood {
  if (outcome === 'win' || outcome === 'overkill') return 'ko';
  if (outcome === 'loss' || outcome === 'loss_overkill' || outcome === 'self_pollution') return 'victory';
  const ratio = opponentMaxIntox > 0 ? opponentIntox / opponentMaxIntox : 0;
  if (ratio >= 0.78) return 'drunk';
  if (ratio >= 0.42) return 'tipsy';
  return 'idle';
}

export function createInitialSave(): PersistentSave {
  return {
    version: SAVE_VERSION,
    xp: 0,
    coins: 120,
    candles: 0,
    candlesInitializedForLevel: 1,
    storyLevel: 1,
    storyWinsAtCurrentLevel: 0,
    showdownRound: 1,
    purchasedSouls: [],
    activeSingleRoundSouls: [],
    activeSpawnBoostSins: [],
    unlockedEndings: [],
    paintingsInspected: [],
    blackBunnyFound: false,
    hasGoddessFragment: false,
    hasSilverKey: false,
    hasGoldenKey: false,
    privateRoomVisits: 0,
    nightInRoomCount: 0,
    overkillAvailableForRoom: false,
    lastLossWasOverkill: false,
    characterName: 'Femme Soule',
    characterTagline: 'Bartender of the Ninth Lounge',
    muted: false,
    level3DoorChoice: 'none',
    highScoreShowdown: 0,
    totalWins: 0,
    totalLosses: 0,
    totalOverkills: 0,
    bestGlassAbv: 0,
  };
}

export function hydrateSave(raw: unknown): PersistentSave {
  const base = createInitialSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<PersistentSave>;
  return {
    ...base,
    ...r,
    xp: typeof r.xp === 'number' && Number.isFinite(r.xp) ? Math.max(0, Math.floor(r.xp)) : base.xp,
    coins: typeof r.coins === 'number' && Number.isFinite(r.coins) ? clampCoins(r.coins) : base.coins,
    candles: typeof r.candles === 'number' && Number.isFinite(r.candles) ? Math.max(0, Math.min(3, Math.floor(r.candles))) : base.candles,
    storyLevel: [1, 2, 3, 4, 5].includes(r.storyLevel as number) ? (r.storyLevel as 1 | 2 | 3 | 4 | 5) : base.storyLevel,
    purchasedSouls: Array.isArray(r.purchasedSouls) ? r.purchasedSouls : [],
    activeSingleRoundSouls: Array.isArray(r.activeSingleRoundSouls) ? r.activeSingleRoundSouls : [],
    activeSpawnBoostSins: Array.isArray(r.activeSpawnBoostSins) ? r.activeSpawnBoostSins : [],
    unlockedEndings: Array.isArray(r.unlockedEndings) ? r.unlockedEndings : [],
    paintingsInspected: Array.isArray(r.paintingsInspected) ? r.paintingsInspected : [],
    characterName: typeof r.characterName === 'string' && r.characterName.trim() ? r.characterName.trim().slice(0, 32) : base.characterName,
    characterTagline: typeof r.characterTagline === 'string' && r.characterTagline.trim() ? r.characterTagline.trim().slice(0, 48) : base.characterTagline,
  };
}

export function syncCandlesOnLevelUp(save: PersistentSave): PersistentSave {
  const level = getPlayerLevel(save.xp);
  const prevMax = getMaxCandlesForLevel(save.candlesInitializedForLevel);
  const newMax = getMaxCandlesForLevel(level);
  if (newMax > prevMax) {
    return {
      ...save,
      candles: Math.min(3, save.candles + (newMax - prevMax)),
      candlesInitializedForLevel: level,
    };
  }
  return save;
}

export function createInitialDuel(save: PersistentSave, rng: () => number = Math.random): DuelState {
  const playerMaxIntox = getEffectivePlayerMaxIntox(save);
  const opponentMaxIntox = getEffectiveOpponentMaxIntox(save);
  const startingHand: CardInstance[] = [{ uid: nextUid('card'), cardId: 'check', level: 1 }];
  if (save.activeSingleRoundSouls.includes('blessed_soul')) {
    startingHand.push({ uid: nextUid('card'), cardId: 'cool_off', level: 1 });
  }
  return {
    phase: 'pour',
    turn: 1,
    glasses: pourThreeGlasses(save, [], 0, rng),
    glassesDrunkByPlayer: 0,
    glassesDrunkByOpponent: 0,
    glassesTowardRule: 0,
    freeChangesLeft: getFreeChangesPerTurn(save),
    paidChangesUsed: 0,
    activeRules: [],
    nextTurnForceRule: false,
    playerIntox: 0,
    playerMaxIntox,
    playerGhostIntox: 0,
    opponentIntox: 0,
    opponentMaxIntox,
    opponentGhostIntox: 0,
    hand: startingHand,
    pendingCardUid: null,
    pendingCoinGlassId: null,
    pendingCoinLevel: 1,
    limitedCardType: null,
    doubleFistActive: false,
    doubleFistLevel: 1,
    doubleFistPicksLeft: 0,
    doubleFistAccumAbv: 0,
    bellActive: false,
    bellLevel: 1,
    pukeyKissActive: false,
    pukeyKissLevel: 1,
    pukeyKissUsedThisMatch: false,
    pukeyKissPendingChecks: null,
    breakthroughPendingChecks: 0,
    breakthroughSkipped: false,
    playerDrankAbvThisTurn: 0,
    opponentDrankAbvThisTurn: 0,
    outcome: 'none',
    coinsEarnedThisDuel: 0,
    xpEarnedThisDuel: 0,
    dialogue: pickRandomLine(DIALOGUE_LINES.pour, rng),
    lastEventLog: 'Three glasses poured. Lock In or Change your lineup.',
    mood: 'idle',
    moodShakeKey: 0,
    pendingDiscardsNeeded: 0,
    turnBonusChecks: 0,
    ruleRerollDiscounted: false,
    duelOverRewardApplied: false,
  };
}

export function getStatusModifierPerGlass(hand: CardInstance[]): { liverReduction: number; badBuzzIncrease: number } {
  let liverReduction = 0;
  let badBuzzIncrease = 0;
  for (const c of hand) {
    if (c.cardId === 'demons_liver') liverReduction += c.level;
    if (c.cardId === 'bad_buzz') badBuzzIncrease += c.level;
  }
  return { liverReduction, badBuzzIncrease };
}

export function applyRuleImmediateEffect(
  ruleId: RuleId,
  duel: DuelState,
  save: PersistentSave,
  rng: () => number = Math.random,
): DuelState {
  let next = { ...duel };
  if (ruleId === 'astaquila') {
    next.opponentIntox = Math.floor(next.opponentIntox / 2);
    next.lastEventLog = `${save.characterName} invoked Astaquila! Intoxication halved to ${next.opponentIntox}.`;
  } else if (ruleId === 'chaos_trick') {
    const unlocked = getAllUnlockedPlayableCards(save.purchasedSouls);
    next.hand = next.hand.map((c) => {
      if (c.cardId === 'demons_liver' || c.cardId === 'bad_buzz') return c;
      const randomId = unlocked[Math.floor(rng() * unlocked.length)];
      return { ...c, cardId: randomId };
    });
    next.lastEventLog = 'Chaos Trick randomized your Deception cards!';
  } else if (ruleId === 'limit') {
    const usable = next.hand.filter((c) => CARDS[c.cardId].category !== 'status');
    if (usable.length > 0) {
      const picked = usable[Math.floor(rng() * usable.length)];
      next.limitedCardType = picked.cardId;
      next.lastEventLog = `Limit: only ${CARDS[picked.cardId].name} may be played this turn.`;
    }
  } else if (ruleId === 'hangover') {
    const nonStatusIndexes = next.hand
      .map((c, idx) => (CARDS[c.cardId].category !== 'status' ? idx : -1))
      .filter((i) => i >= 0);
    if (nonStatusIndexes.length > 0) {
      const idx = nonStatusIndexes[Math.floor(rng() * nonStatusIndexes.length)];
      const buzzLv = (1 + Math.floor(rng() * 4)) as 1 | 2 | 3 | 4;
      next.hand = next.hand.map((c, i) =>
        i === idx ? { uid: nextUid('card'), cardId: 'bad_buzz', level: buzzLv, turnsRemaining: 2 } : c,
      );
      next.lastEventLog = `Hangover cursed one card into Bad Buzz Lv.${buzzLv}!`;
    } else {
      next.hand = [...next.hand, { uid: nextUid('card'), cardId: 'bad_buzz', level: 1, turnsRemaining: 2 }];
      next.lastEventLog = 'Hangover slipped Bad Buzz Lv.1 into your hand!';
    }
  } else if (ruleId === 'triple') {
    next.nextTurnForceRule = true;
  }
  return next;
}

export function triggerNewRule(
  duel: DuelState,
  save: PersistentSave,
  rng: () => number = Math.random,
): DuelState {
  const maxRules = save.storyLevel >= 3 ? 2 : 1;
  const available = RULE_LIST.map((r) => r.id).filter((id) => !duel.activeRules.includes(id));
  const picked = available[Math.floor(rng() * available.length)] ?? 'hellspirytus';
  const nextRules = duel.activeRules.length >= maxRules ? [...duel.activeRules.slice(1), picked] : [...duel.activeRules, picked];
  let next: DuelState = {
    ...duel,
    activeRules: nextRules,
    limitedCardType: picked === 'limit' ? duel.limitedCardType : null,
    dialogue: pickRandomLine(DIALOGUE_LINES.opponentRule, rng),
    mood: 'smug',
    lastEventLog: `New Rule: ${RULES[picked].name} — ${RULES[picked].shortLabel}.`,
  };
  next = applyRuleImmediateEffect(picked, next, save, rng);
  return next;
}

export function rerollRule(
  duel: DuelState,
  save: PersistentSave,
  ruleIndex: number,
  rng: () => number = Math.random,
): { duel: DuelState; save: PersistentSave; ok: boolean; message: string } {
  const currentRule = duel.activeRules[ruleIndex];
  if (!currentRule) return { duel, save, ok: false, message: 'No active rule to change.' };
  const cost = getRuleRerollCost(currentRule, save, duel.activeRules);
  if (save.coins < cost) return { duel, save, ok: false, message: `Need ${cost} coins to change ${RULES[currentRule].name}.` };
  const candidates = RULE_LIST.map((r) => r.id).filter((id) => !duel.activeRules.includes(id));
  const replacement = candidates[Math.floor(rng() * candidates.length)] ?? currentRule;
  const nextRules = [...duel.activeRules];
  nextRules[ruleIndex] = replacement;
  const nextSave: PersistentSave = { ...save, coins: clampCoins(save.coins - cost) };
  let nextDuel: DuelState = {
    ...duel,
    activeRules: nextRules,
    limitedCardType: null,
    lastEventLog: `Paid ${cost} coins to swap ${RULES[currentRule].name} for ${RULES[replacement].name}.`,
  };
  nextDuel = applyRuleImmediateEffect(replacement, nextDuel, nextSave, rng);
  // If we changed pool-affecting rules during pour phase, re-pour the glasses
  if (nextDuel.phase === 'pour' && ['water_chaser', 'hellspirytus', 'sudden_death', 'armageddon', 'astaquila'].includes(replacement)) {
    nextDuel.glasses = pourThreeGlasses(nextSave, nextDuel.activeRules, nextDuel.opponentIntox, rng);
  }
  return { duel: nextDuel, save: nextSave, ok: true, message: nextDuel.lastEventLog };
}

export function drawCardForDrink(drinkId: DrinkId, rng: () => number = Math.random): CardInstance {
  const def = DRINKS[drinkId];
  let cardId: CardId;
  if (def.cardDrawn === 'standard') {
    cardId = STANDARD_POOL_CARDS[Math.floor(rng() * STANDARD_POOL_CARDS.length)];
  } else {
    cardId = def.cardDrawn;
  }
  return { uid: nextUid('card'), cardId, level: 1 };
}

export function evaluateDuelOutcome(duel: DuelState): DuelState['outcome'] {
  if (duel.playerMaxIntox <= 0) return 'self_pollution';
  const playerBusted = duel.playerIntox >= duel.playerMaxIntox;
  let opponentBusted = duel.opponentIntox >= duel.opponentMaxIntox;
  const opponentOverkill = duel.opponentIntox >= duel.opponentMaxIntox + 10;
  const playerOverkill = duel.playerIntox >= duel.playerMaxIntox + 10;

  if (duel.activeRules.includes('last_call') && opponentBusted && !opponentOverkill) {
    opponentBusted = false; // Handled by resetting opponent to Max - 6
  }

  if (playerBusted && opponentBusted) return 'draw';
  if (opponentOverkill) return 'overkill';
  if (opponentBusted) return 'win';
  if (playerOverkill) return 'loss_overkill';
  if (playerBusted) return 'loss';
  return 'none';
}

export function resolveTurnAfterDrinks(
  duel: DuelState,
  save: PersistentSave,
  drawnDrinkIds: DrinkId[],
  rng: () => number = Math.random,
): { duel: DuelState; save: PersistentSave } {
  let next = { ...duel };
  let nextSave = { ...save };

  // Handle Femme's Blessing rule: Max drops by 10 unless strictly higher ABV than opponent
  if (next.activeRules.includes('femmes_blessing') && !next.breakthroughSkipped) {
    if (next.playerDrankAbvThisTurn <= next.opponentDrankAbvThisTurn) {
      next.playerMaxIntox -= 10;
      next.lastEventLog += ` Femme's Blessing dropped your Max by 10!`;
    }
  }

  // Handle Last Call non-overkill reset
  if (
    next.activeRules.includes('last_call') &&
    next.opponentIntox >= next.opponentMaxIntox &&
    next.opponentIntox < next.opponentMaxIntox + 10
  ) {
    next.opponentIntox = Math.max(0, next.opponentMaxIntox - 6);
    next.lastEventLog += ` Last Call saved ${nextSave.characterName}! Reset to ${next.opponentIntox}.`;
  }

  // Apply coin rewards per glass
  const coinMult = getCoinMultiplier(nextSave, next.activeRules);
  const baseCoinsThisTurn = drawnDrinkIds.length * 10;
  if (baseCoinsThisTurn > 0) {
    const earned = baseCoinsThisTurn * coinMult;
    next.coinsEarnedThisDuel += earned;
    nextSave.coins = clampCoins(nextSave.coins + earned);
  }

  // Check outcome
  const outcome = evaluateDuelOutcome(next);
  next.outcome = outcome;
  next.mood = computeMood(next.opponentIntox, next.opponentMaxIntox, outcome);

  if (outcome !== 'none') {
    next.phase = 'round_end';
    if (!next.duelOverRewardApplied) {
      next.duelOverRewardApplied = true;
      if (outcome === 'win' || outcome === 'overkill') {
        const bonus = (outcome === 'overkill' ? 95 : 50) * coinMult;
        next.coinsEarnedThisDuel += bonus;
        nextSave.coins = clampCoins(nextSave.coins + bonus);
        nextSave.totalWins += 1;
        next.dialogue = pickRandomLine(
          outcome === 'overkill' ? DIALOGUE_LINES.overkill : DIALOGUE_LINES.win,
          rng,
        );
        if (next.pukeyKissUsedThisMatch) {
          nextSave.hasGoddessFragment = true;
          next.lastEventLog += ' You recovered the Goddess Fragment!';
        }
        if (outcome === 'overkill') {
          nextSave.totalOverkills += 1;
          nextSave.overkillAvailableForRoom = true;
        }
        if (nextSave.storyLevel < 5) {
          nextSave.storyWinsAtCurrentLevel += 1;
        } else {
          nextSave.showdownRound = Math.min(99, nextSave.showdownRound + 1);
          nextSave.highScoreShowdown = Math.max(nextSave.highScoreShowdown, nextSave.showdownRound);
        }
        // Clear single-round buffs & spawn boosts after a completed match
        nextSave.activeSingleRoundSouls = [];
        nextSave.activeSpawnBoostSins = [];
      } else if (outcome === 'loss' || outcome === 'loss_overkill' || outcome === 'self_pollution') {
        nextSave.totalLosses += 1;
        nextSave.lastLossWasOverkill = outcome === 'loss_overkill';
        next.dialogue = pickRandomLine(DIALOGUE_LINES.loss, rng);
        nextSave.activeSingleRoundSouls = [];
        nextSave.activeSpawnBoostSins = [];
      } else if (outcome === 'draw') {
        next.dialogue = 'Both of us hit the floor! Pour it again—draw.';
      }
      nextSave = syncCandlesOnLevelUp(nextSave);
    }
    return { duel: next, save: nextSave };
  }

  // Tick down status cards (Demon's Liver & Bad Buzz)
  next.hand = next.hand
    .map((c) => {
      if (c.cardId === 'demons_liver' || c.cardId === 'bad_buzz') {
        const left = (c.turnsRemaining ?? 2) - 1;
        return left > 0 ? { ...c, turnsRemaining: left } : null;
      }
      return c;
    })
    .filter(Boolean) as CardInstance[];

  // Pukey Kiss clears hand & leaves 0..3 Checks
  if (next.pukeyKissPendingChecks !== null) {
    const checkCount = next.pukeyKissPendingChecks;
    next.hand = [];
    for (let i = 0; i < checkCount; i++) {
      next.hand.push({ uid: nextUid('card'), cardId: 'check', level: 1 });
    }
    next.pukeyKissPendingChecks = null;
  } else {
    // Draw cards for each glass drunk
    const newCards = drawnDrinkIds.map((d) => drawCardForDrink(d, rng));
    // Breakthrough bonus checks
    for (let i = 0; i < next.breakthroughPendingChecks; i++) {
      newCards.push({ uid: nextUid('card'), cardId: 'check', level: 1 });
    }
    next.breakthroughPendingChecks = 0;
    next.hand = [...next.hand, ...newCards];
  }

  // Reset per-turn flags
  next.doubleFistActive = false;
  next.doubleFistPicksLeft = 0;
  next.doubleFistAccumAbv = 0;
  next.bellActive = false;
  next.pukeyKissActive = false;
  next.breakthroughSkipped = false;
  next.limitedCardType = null;
  next.turn += 1;

  // Check rule trigger (every 3 glasses drunk by opponent, doubled under Double, forced next turn under Triple)
  const shouldTriggerRule = next.nextTurnForceRule || next.glassesTowardRule >= 3;
  if (shouldTriggerRule) {
    next.glassesTowardRule = Math.max(0, next.glassesTowardRule - 3);
    next.nextTurnForceRule = false;
    next = triggerNewRule(next, nextSave, rng);
  }

  // Check hand size cap (status cards count separately so they don't punish the player unfairly)
  const level = getPlayerLevel(nextSave.xp);
  const maxHand = getBaseHandSize(level);
  const nonStatusCount = next.hand.filter((c) => CARDS[c.cardId].category !== 'status').length;
  if (nonStatusCount > maxHand) {
    next.pendingDiscardsNeeded = nonStatusCount - maxHand;
    next.phase = 'discard';
    next.lastEventLog = `Hand full! Discard ${next.pendingDiscardsNeeded} card(s) for coins.`;
    return { duel: next, save: nextSave };
  }

  next.pendingDiscardsNeeded = 0;
  next.freeChangesLeft = getFreeChangesPerTurn(nextSave);
  next.paidChangesUsed = 0;
  next.glasses = pourThreeGlasses(nextSave, next.activeRules, next.opponentIntox, rng);
  next.phase = 'pour';
  if (!shouldTriggerRule) {
    next.dialogue = pickRandomLine(DIALOGUE_LINES.pour, rng);
  }
  return { duel: next, save: nextSave };
}

export function startNextTurnAfterDiscard(
  duel: DuelState,
  save: PersistentSave,
  rng: () => number = Math.random,
): DuelState {
  return {
    ...duel,
    pendingDiscardsNeeded: 0,
    freeChangesLeft: getFreeChangesPerTurn(save),
    paidChangesUsed: 0,
    glasses: pourThreeGlasses(save, duel.activeRules, duel.opponentIntox, rng),
    phase: 'pour',
    dialogue: pickRandomLine(DIALOGUE_LINES.pour, rng),
    lastEventLog: `Turn ${duel.turn}: three new glasses poured.`,
  };
}

export function canPurchaseSoul(save: PersistentSave, soulId: string): { ok: boolean; reason: string } {
  const soul = ALL_SOULS.find((s) => s.id === soulId);
  if (!soul) return { ok: false, reason: 'Soul not found' };
  if (save.purchasedSouls.includes(soulId) && soul.category !== 'single_round' && !(soul.category === 'sin' && soul.tier === 5)) {
    return { ok: false, reason: 'Already owned' };
  }
  if (soul.category === 'single_round' && save.activeSingleRoundSouls.includes(soulId)) {
    return { ok: false, reason: 'Active for next round' };
  }
  if (soul.category === 'key') {
    return { ok: false, reason: 'Earned from the wall mirror' };
  }
  if (soul.sinKey && soul.tier && soul.tier > 1) {
    const prevId = `sin_${soul.sinKey}_${soul.tier - 1}`;
    if (!save.purchasedSouls.includes(prevId)) {
      return { ok: false, reason: `Requires Tier ${soul.tier - 1} first` };
    }
  }
  if (soul.sinKey === 'lustful' && soul.tier === 1 && save.nightInRoomCount < 1 && save.totalOverkills < 1) {
    return { ok: false, reason: 'Requires an Overkill win / private room night' };
  }
  if (soul.category === 'lost' && soul.tier && soul.tier > 1) {
    const prevId = `lost_${soul.tier - 1}`;
    if (!save.purchasedSouls.includes(prevId)) {
      return { ok: false, reason: `Requires Lost Soul ${soul.tier - 1} first` };
    }
  }
  if (soul.category === 'cursed' && soul.tier && soul.tier > 1) {
    const prevId = `cursed_${soul.tier - 1}`;
    if (!save.purchasedSouls.includes(prevId)) {
      return { ok: false, reason: `Requires Cursed Soul ${soul.tier - 1} first` };
    }
  }
  if (save.coins < soul.cost) {
    return { ok: false, reason: `Need ${soul.cost} coins` };
  }
  return { ok: true, reason: '' };
}

export function purchaseSoul(save: PersistentSave, soulId: string): { save: PersistentSave; ok: boolean; message: string } {
  const check = canPurchaseSoul(save, soulId);
  if (!check.ok) return { save, ok: false, message: check.reason };
  const soul = ALL_SOULS.find((s) => s.id === soulId)!;
  const nextPurchased = save.purchasedSouls.includes(soulId)
    ? save.purchasedSouls
    : [...save.purchasedSouls, soulId];
  const nextSingle = soul.category === 'single_round'
    ? [...save.activeSingleRoundSouls, soulId]
    : save.activeSingleRoundSouls;
  const nextBoosts =
    soul.category === 'sin' && soul.tier === 5 && soul.sinKey && !save.activeSpawnBoostSins.includes(soul.sinKey)
      ? [...save.activeSpawnBoostSins, soul.sinKey]
      : save.activeSpawnBoostSins;
  return {
    save: {
      ...save,
      coins: clampCoins(save.coins - soul.cost),
      purchasedSouls: nextPurchased,
      activeSingleRoundSouls: nextSingle,
      activeSpawnBoostSins: nextBoosts,
    },
    ok: true,
    message: `Acquired ${soul.name}: ${soul.effect}`,
  };
}

export function unlockEnding(save: PersistentSave, endingId: EndingId): PersistentSave {
  if (save.unlockedEndings.includes(endingId)) return save;
  return {
    ...save,
    unlockedEndings: [...save.unlockedEndings, endingId],
  };
}
