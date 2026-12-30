export type DrinkId =
  | 'water'
  | 'hellmouth'
  | 'hellquila'
  | 'hellspirytus'
  | 'lucifabsinthe'
  | 'belphemead'
  | 'asmoretto'
  | 'satavodka'
  | 'mammotreau'
  | 'leviavit'
  | 'beelzebourbon'
  | 'astaquila';

export type SinName =
  | 'prideful'
  | 'slothful'
  | 'wrathful'
  | 'greedy'
  | 'gluttonous'
  | 'envious'
  | 'lustful';

export type CardId =
  | 'check'
  | 'double_fist'
  | 'cool_off'
  | 'heaven_or_hell'
  | 'bell_of_confusion'
  | 'demons_blessing'
  | 'breakthrough'
  | 'doping'
  | 'resetting_shot'
  | 'pukey_kiss'
  | 'demons_liver'
  | 'bad_buzz';

export type RuleId =
  | 'water_chaser'
  | 'hellspirytus'
  | 'sudden_death'
  | 'armageddon'
  | 'astaquila'
  | 'double'
  | 'triple'
  | 'chaos_trick'
  | 'brain_fog'
  | 'limit'
  | 'trick_tax'
  | 'hangover'
  | 'demons_decree'
  | 'last_call'
  | 'femmes_blessing';

export type SoulCategory =
  | 'sin'
  | 'lost'
  | 'virtue'
  | 'single_round'
  | 'cursed'
  | 'key';

export type EndingId =
  | 'perdition'
  | 'cocytus'
  | 'darling_died'
  | 'self_pollution'
  | 'pandoras_box'
  | 'im_in'
  | 'riveder_le_stelle'
  | 'hell_within_you'
  | 'lussuria'
  | 'goddess_regained'
  | 'paradise_lost';

export type GifMoodSlot = 'idle' | 'tipsy' | 'drunk' | 'smug' | 'player';

export type CharacterMood = 'idle' | 'tipsy' | 'drunk' | 'smug' | 'ko' | 'victory';

export type DuelPhase =
  | 'pour'
  | 'shuffling'
  | 'card_play'
  | 'targeting'
  | 'coin_flip'
  | 'glass_select'
  | 'resolving'
  | 'discard'
  | 'round_end';

export type AppScreen =
  | 'title'
  | 'duel'
  | 'explore_bar'
  | 'explore_restroom'
  | 'ending'
  | 'final_glass';

export interface DrinkDef {
  id: DrinkId;
  name: string;
  baseAbv: number | null; // null for Astaquila (variable)
  liquidColor: string;
  rimColor: string;
  glassShape: 'coupe' | 'tumbler' | 'shot' | 'flute' | 'goblet';
  cardDrawn: CardId | 'standard';
  unlockLabel: string;
  sinKey?: SinName;
  shortNote: string;
}

export interface CardDef {
  id: CardId;
  name: string;
  category: 'standard' | 'special' | 'status';
  sourceDrink?: DrinkId;
  sinKey?: SinName;
  endsCardPhase?: boolean;
  needsGlassTarget?: boolean;
  baseReqs: [number, number, number, number];
  levelDescriptions: [string, string, string, string];
  shortTag: string;
}

export interface RuleDef {
  id: RuleId;
  name: string;
  rerollCost: number;
  description: string;
  shortLabel: string;
}

export interface SoulDef {
  id: string;
  name: string;
  category: SoulCategory;
  cost: number;
  sinKey?: SinName;
  tier?: number; // 1..5 for Sin, 1..3 for Lost/Cursed
  effect: string;
  location: 'bar' | 'restroom' | 'mirror';
}

export interface EndingDef {
  id: EndingId;
  number: number;
  title: string;
  type: 'Bad End' | 'Secret/Bad End' | 'True End?' | 'True End' | 'Happy End';
  summary: string;
  requirement: string;
  epilogue: string;
}

export interface CardInstance {
  uid: string;
  cardId: CardId;
  level: 1 | 2 | 3 | 4; // Used mainly for status cards (Demon's Liver / Bad Buzz)
  turnsRemaining?: number; // For Demon's Liver / Bad Buzz (2 turns)
}

export interface GlassState {
  id: string;
  drinkId: DrinkId;
  baseAbv: number;
  multiplier: number; // From Demon's Blessing
  revealed: boolean;
  smashed: boolean;
  takenBy: 'none' | 'player' | 'opponent';
  coinConverted?: boolean;
}

export interface RunModifiers {
  virtueMaxBonus: number;
  singleRoundIds: string[]; // 'blessed_soul', 'drunkards_soul', 'misers_soul', 'intolerants_soul'
  spawnBoostSins: SinName[]; // Tier V sin souls bought for next round
  coolOffMaxPenalty: number;
  blessingMaxPenalty: number;
}

export interface DuelState {
  phase: DuelPhase;
  turn: number;
  glasses: GlassState[];
  glassesDrunkByPlayer: number;
  glassesDrunkByOpponent: number;
  glassesTowardRule: number;
  freeChangesLeft: number;
  paidChangesUsed: number;
  activeRules: RuleId[];
  nextTurnForceRule: boolean;
  playerIntox: number;
  playerMaxIntox: number;
  playerGhostIntox: number;
  opponentIntox: number;
  opponentMaxIntox: number;
  opponentGhostIntox: number;
  hand: CardInstance[];
  pendingCardUid: string | null;
  pendingCoinGlassId: string | null;
  pendingCoinLevel: 1 | 2 | 3 | 4;
  limitedCardType: CardId | null;
  doubleFistActive: boolean;
  doubleFistLevel: 1 | 2 | 3 | 4;
  doubleFistPicksLeft: number;
  doubleFistAccumAbv: number;
  bellActive: boolean;
  bellLevel: 1 | 2 | 3 | 4;
  pukeyKissActive: boolean;
  pukeyKissLevel: 1 | 2 | 3 | 4;
  pukeyKissUsedThisMatch: boolean;
  pukeyKissPendingChecks: number | null;
  breakthroughPendingChecks: number;
  breakthroughSkipped: boolean;
  playerDrankAbvThisTurn: number;
  opponentDrankAbvThisTurn: number;
  outcome: 'none' | 'win' | 'overkill' | 'loss' | 'loss_overkill' | 'draw' | 'self_pollution';
  coinsEarnedThisDuel: number;
  xpEarnedThisDuel: number;
  dialogue: string;
  lastEventLog: string;
  mood: CharacterMood;
  moodShakeKey: number;
  pendingDiscardsNeeded: number;
  turnBonusChecks: number;
  ruleRerollDiscounted: boolean;
  duelOverRewardApplied: boolean;
}

export interface PersistentSave {
  version: number;
  xp: number;
  coins: number;
  candles: number;
  candlesInitializedForLevel: number;
  storyLevel: 1 | 2 | 3 | 4 | 5;
  storyWinsAtCurrentLevel: number;
  showdownRound: number; // 1..99
  purchasedSouls: string[];
  activeSingleRoundSouls: string[];
  activeSpawnBoostSins: SinName[];
  unlockedEndings: EndingId[];
  paintingsInspected: ('bar' | 'restroom' | 'private_room')[];
  blackBunnyFound: boolean;
  hasGoddessFragment: boolean;
  hasSilverKey: boolean;
  hasGoldenKey: boolean;
  privateRoomVisits: number;
  nightInRoomCount: number;
  overkillAvailableForRoom: boolean;
  lastLossWasOverkill: boolean;
  characterName: string;
  characterTagline: string;
  muted: boolean;
  level3DoorChoice: 'none' | 'close_hell' | 'open_door';
  highScoreShowdown: number;
  totalWins: number;
  totalLosses: number;
  totalOverkills: number;
  bestGlassAbv: number;
}

export interface EndingSnapshot {
  endingId: EndingId;
  storyLevel: number;
  showdownRound: number;
  playerLevel: number;
  coins: number;
  soulsCollected: number;
  endingsUnlocked: number;
  overkills: number;
}

export interface GifAssetMap {
  idle: string | null;
  tipsy: string | null;
  drunk: string | null;
  smug: string | null;
  player: string | null;
}
