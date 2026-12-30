import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_SOULS, DRINK_LIST, ENDING_LIST, RULE_LIST } from './data';
import {
  clampAbv,
  createInitialDuel,
  createInitialSave,
  evaluateDuelOutcome,
  getActiveCardLevel,
  getAvailableDrinkPool,
  getBaseHandSize,
  getBaseMaxIntox,
  getCardRequiredIntox,
  getEffectiveGlassAbv,
  getEffectiveOpponentMaxIntox,
  getEffectivePlayerMaxIntox,
  getFreeChangesPerTurn,
  getMaxCandlesForLevel,
  getOpponentScalingBonus,
  getPlayerLevel,
  LEVEL_XP_THRESHOLDS,
  purchaseSoul,
  resolveTurnAfterDrinks,
} from './rules';

test('catalog completeness: 12 drinks, 15 rules, 54 souls, 11 endings', () => {
  assert.equal(DRINK_LIST.length, 12);
  assert.equal(RULE_LIST.length, 15);
  assert.equal(ALL_SOULS.length, 54);
  assert.equal(ENDING_LIST.length, 11);

  assert.equal(ALL_SOULS.filter((s) => s.category === 'sin').length, 35);
  assert.equal(ALL_SOULS.filter((s) => s.category === 'lost').length, 3);
  assert.equal(ALL_SOULS.filter((s) => s.category === 'virtue').length, 7);
  assert.equal(ALL_SOULS.filter((s) => s.category === 'single_round').length, 4);
  assert.equal(ALL_SOULS.filter((s) => s.category === 'cursed').length, 3);
  assert.equal(ALL_SOULS.filter((s) => s.category === 'key').length, 2);
});

test('player level scaling: max intoxication, hand size, and candles', () => {
  assert.equal(getBaseMaxIntox(1), 15);
  assert.equal(getBaseMaxIntox(10), 24);
  assert.equal(getBaseMaxIntox(20), 34);

  assert.equal(getBaseHandSize(1), 2);
  assert.equal(getBaseHandSize(5), 2);
  assert.equal(getBaseHandSize(6), 3);
  assert.equal(getBaseHandSize(14), 3);
  assert.equal(getBaseHandSize(15), 4);

  assert.equal(getMaxCandlesForLevel(1), 0);
  assert.equal(getMaxCandlesForLevel(2), 0);
  assert.equal(getMaxCandlesForLevel(3), 1);
  assert.equal(getMaxCandlesForLevel(6), 2);
  assert.equal(getMaxCandlesForLevel(10), 3);

  assert.equal(getPlayerLevel(0), 1);
  assert.equal(getPlayerLevel(LEVEL_XP_THRESHOLDS[19]), 20);
});

test('opponent scaling across story levels 1-4 and level 5 endurance', () => {
  assert.equal(getOpponentScalingBonus(1), 10);
  assert.equal(getOpponentScalingBonus(2), 20);
  assert.equal(getOpponentScalingBonus(3), 30);
  assert.equal(getOpponentScalingBonus(4), 40);
  assert.equal(getOpponentScalingBonus(5, 1), 50);
  assert.equal(getOpponentScalingBonus(5, 10), 50);
  assert.equal(getOpponentScalingBonus(5, 11), 60);

  const save = createInitialSave();
  assert.equal(getEffectivePlayerMaxIntox(save), 15);
  assert.equal(getEffectiveOpponentMaxIntox(save), 25);
});

test('glass ABV clamping and rule multipliers', () => {
  assert.equal(clampAbv(140), 99);
  assert.equal(clampAbv(-150), -99);

  const glass = {
    id: 'g1',
    drinkId: 'hellspirytus' as const,
    baseAbv: 9,
    multiplier: 5,
    revealed: true,
    smashed: false,
    takenBy: 'none' as const,
  };
  assert.equal(getEffectiveGlassAbv(glass, []), 45);
  assert.equal(getEffectiveGlassAbv(glass, ['double']), 90);
  assert.equal(getEffectiveGlassAbv(glass, ['triple']), 99);
});

test('drink pools respect rules (Armageddon, Sudden Death, Astaquila)', () => {
  const save = createInitialSave();
  const armageddon = getAvailableDrinkPool(save, ['armageddon'], 12);
  assert.deepEqual(
    armageddon.map((d) => d.drinkId).sort(),
    ['hellspirytus', 'water'],
  );

  const suddenDeath = getAvailableDrinkPool(save, ['sudden_death'], 12);
  assert.ok(suddenDeath.every((d) => d.abv >= 5));

  const astaquila = getAvailableDrinkPool(save, ['astaquila'], 14);
  const aEntry = astaquila.find((d) => d.drinkId === 'astaquila');
  assert.ok(aEntry);
  assert.equal(aEntry.abv, 7);
});

test('card upgrade tiers and rule modifiers (Brain Fog & Blessed Soul)', () => {
  const save = createInitialSave();
  save.purchasedSouls = ['lost_1', 'lost_2']; // Unlocks up to Lv.3 for standard cards
  const duel = createInitialDuel(save);
  duel.playerIntox = 15;
  assert.equal(getActiveCardLevel(save, duel, 'check'), 2);
  duel.playerIntox = 26;
  assert.equal(getActiveCardLevel(save, duel, 'check'), 3);

  duel.activeRules = ['brain_fog'];
  assert.equal(getCardRequiredIntox(save, duel, 'check', 1), 21);

  save.activeSingleRoundSouls = ['blessed_soul'];
  assert.equal(getCardRequiredIntox(save, duel, 'check', 1), 18);
});

test('win, overkill, loss, draw, self-pollution, and Last Call resolution', () => {
  const save = createInitialSave();
  const duel = createInitialDuel(save);

  // Exact cap counts as vomiting (loss)
  duel.playerIntox = duel.playerMaxIntox;
  duel.opponentIntox = 5;
  assert.equal(evaluateDuelOutcome(duel), 'loss');

  // Self-pollution when max <= 0
  duel.playerMaxIntox = 0;
  assert.equal(evaluateDuelOutcome(duel), 'self_pollution');

  // Overkill win at +10 over cap
  duel.playerMaxIntox = 15;
  duel.playerIntox = 5;
  duel.opponentIntox = duel.opponentMaxIntox + 10;
  assert.equal(evaluateDuelOutcome(duel), 'overkill');

  // Draw when both hit cap simultaneously
  duel.playerIntox = duel.playerMaxIntox;
  duel.opponentIntox = duel.opponentMaxIntox;
  assert.equal(evaluateDuelOutcome(duel), 'draw');

  // Last Call prevents non-overkill win and resets opponent to Max - 6
  const lastCallDuel = createInitialDuel(save);
  lastCallDuel.activeRules = ['last_call'];
  lastCallDuel.opponentIntox = lastCallDuel.opponentMaxIntox + 2;
  const resolved = resolveTurnAfterDrinks(lastCallDuel, save, ['hellmouth'], () => 0.5);
  assert.equal(resolved.duel.outcome, 'none');
  assert.equal(resolved.duel.opponentIntox, lastCallDuel.opponentMaxIntox - 6);
});

test('purchasing souls enforces prerequisites and updates free changes', () => {
  let save = createInitialSave();
  save.coins = 500;
  assert.equal(purchaseSoul(save, 'sin_prideful_2').ok, false);
  const bought1 = purchaseSoul(save, 'sin_prideful_1');
  assert.equal(bought1.ok, true);
  save = bought1.save;
  assert.equal(purchaseSoul(save, 'sin_prideful_2').ok, true);

  const cursed1 = purchaseSoul(save, 'cursed_1');
  assert.equal(cursed1.ok, true);
  assert.equal(getFreeChangesPerTurn(cursed1.save), 2);
});
