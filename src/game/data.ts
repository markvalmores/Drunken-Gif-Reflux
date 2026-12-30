import type {
  CardDef,
  CardId,
  DrinkDef,
  DrinkId,
  EndingDef,
  EndingId,
  RuleDef,
  RuleId,
  SinName,
  SoulDef,
} from './types';

export const DEFAULT_OPPONENT_PORTRAIT =
  'https://media1.tenor.com/m/bDgHy1jjuQUAAAAd/femme-soule-soule.gif';
export const FALLBACK_OPPONENT_PORTRAIT =
  '/src/assets/images/opponent_portrait_default_1798611851638.jpg';
export const TITLE_BAR_BACKDROP =
  'https://w.wallhaven.cc/full/d8/wallhaven-d827zl.jpg';
export const FALLBACK_TITLE_BACKDROP =
  '/src/assets/images/title_bar_backdrop_1798611850384.jpg';
export const BAR_INTERIOR_SCENE = '/src/assets/images/bar_interior_scene_1798611850333.jpg';
export const RESTROOM_MIRROR_SCENE = '/src/assets/images/restroom_mirror_scene_1798611851941.jpg';

export const STANDARD_POOL_CARDS: CardId[] = ['check', 'double_fist', 'cool_off'];

export const SINS_META: { key: SinName; label: string; bottle: DrinkId; card: CardId }[] = [
  { key: 'prideful', label: 'Prideful', bottle: 'lucifabsinthe', card: 'heaven_or_hell' },
  { key: 'slothful', label: 'Slothful', bottle: 'belphemead', card: 'bell_of_confusion' },
  { key: 'wrathful', label: 'Wrathful', bottle: 'satavodka', card: 'breakthrough' },
  { key: 'greedy', label: 'Greedy', bottle: 'mammotreau', card: 'demons_blessing' },
  { key: 'gluttonous', label: 'Gluttonous', bottle: 'beelzebourbon', card: 'doping' },
  { key: 'envious', label: 'Envious', bottle: 'leviavit', card: 'resetting_shot' },
  { key: 'lustful', label: 'Lustful', bottle: 'asmoretto', card: 'pukey_kiss' },
];

export const DRINKS: Record<DrinkId, DrinkDef> = {
  water: {
    id: 'water',
    name: 'Water',
    baseAbv: -3,
    liquidColor: '#76b5c5',
    rimColor: '#c2e7f0',
    glassShape: 'tumbler',
    cardDrawn: 'standard',
    unlockLabel: 'Water Chaser / Armageddon / Heaven or Hell',
    shortNote: 'Cools intoxication by 3.',
  },
  hellmouth: {
    id: 'hellmouth',
    name: 'Hellmouth',
    baseAbv: 1,
    liquidColor: '#d97a41',
    rimColor: '#f6c391',
    glassShape: 'shot',
    cardDrawn: 'standard',
    unlockLabel: 'Default pool',
    shortNote: 'Mild house opener.',
  },
  hellquila: {
    id: 'hellquila',
    name: 'Hellquila',
    baseAbv: 5,
    liquidColor: '#c84b31',
    rimColor: '#f4a261',
    glassShape: 'tumbler',
    cardDrawn: 'standard',
    unlockLabel: 'Default pool',
    shortNote: 'Heavy infernal agave.',
  },
  hellspirytus: {
    id: 'hellspirytus',
    name: 'Hellspirytus',
    baseAbv: 9,
    liquidColor: '#b31d2f',
    rimColor: '#ff7d6b',
    glassShape: 'shot',
    cardDrawn: 'standard',
    unlockLabel: 'Hellspirytus / Armageddon / Heaven or Hell',
    shortNote: 'Rectified hellfire spirit.',
  },
  lucifabsinthe: {
    id: 'lucifabsinthe',
    name: 'Lucifabsinthe',
    baseAbv: 1,
    liquidColor: '#6ca166',
    rimColor: '#c4e3b2',
    glassShape: 'coupe',
    cardDrawn: 'heaven_or_hell',
    unlockLabel: 'Buy Prideful Soul I',
    sinKey: 'prideful',
    shortNote: 'Draws Heaven or Hell.',
  },
  belphemead: {
    id: 'belphemead',
    name: 'Belphemead',
    baseAbv: 1,
    liquidColor: '#c9a14a',
    rimColor: '#f2e09b',
    glassShape: 'goblet',
    cardDrawn: 'bell_of_confusion',
    unlockLabel: 'Buy Slothful Soul I',
    sinKey: 'slothful',
    shortNote: 'Draws Bell of Confusion.',
  },
  asmoretto: {
    id: 'asmoretto',
    name: 'Asmoretto',
    baseAbv: 1,
    liquidColor: '#b04e72',
    rimColor: '#f0b2c6',
    glassShape: 'coupe',
    cardDrawn: 'pukey_kiss',
    unlockLabel: 'Buy Lustful Soul I',
    sinKey: 'lustful',
    shortNote: 'Draws secret Pukey Kiss.',
  },
  satavodka: {
    id: 'satavodka',
    name: 'Satavodka',
    baseAbv: 5,
    liquidColor: '#b8c6d4',
    rimColor: '#edf3f8',
    glassShape: 'shot',
    cardDrawn: 'breakthrough',
    unlockLabel: 'Buy Wrathful Soul I',
    sinKey: 'wrathful',
    shortNote: 'Draws Breakthrough.',
  },
  mammotreau: {
    id: 'mammotreau',
    name: 'Mammotreau',
    baseAbv: 5,
    liquidColor: '#d48d2a',
    rimColor: '#f8d38d',
    glassShape: 'flute',
    cardDrawn: 'demons_blessing',
    unlockLabel: 'Buy Greedy Soul I',
    sinKey: 'greedy',
    shortNote: "Draws Demon's Blessing.",
  },
  leviavit: {
    id: 'leviavit',
    name: 'Leviavit',
    baseAbv: 5,
    liquidColor: '#3f7c8a',
    rimColor: '#98d2df',
    glassShape: 'flute',
    cardDrawn: 'resetting_shot',
    unlockLabel: 'Buy Envious Soul I',
    sinKey: 'envious',
    shortNote: 'Draws Resetting Shot.',
  },
  beelzebourbon: {
    id: 'beelzebourbon',
    name: 'Beelzebourbon',
    baseAbv: 5,
    liquidColor: '#8d4323',
    rimColor: '#df9467',
    glassShape: 'tumbler',
    cardDrawn: 'doping',
    unlockLabel: 'Buy Gluttonous Soul I',
    sinKey: 'gluttonous',
    shortNote: 'Draws Doping.',
  },
  astaquila: {
    id: 'astaquila',
    name: 'Astaquila',
    baseAbv: null,
    liquidColor: '#7a3559',
    rimColor: '#e598b6',
    glassShape: 'goblet',
    cardDrawn: 'standard',
    unlockLabel: 'Astaquila rule',
    shortNote: "ABV equals opponent's halved intoxication.",
  },
};

export const DRINK_LIST: DrinkDef[] = Object.values(DRINKS);

export const CARDS: Record<CardId, CardDef> = {
  check: {
    id: 'check',
    name: 'Check',
    category: 'standard',
    needsGlassTarget: true,
    baseReqs: [1, 13, 25, 37],
    levelDescriptions: [
      'Reveal the contents of 1 chosen glass.',
      'Reveal 1 glass. 30% chance to reveal a second.',
      'Reveal 1 glass. 60% chance to reveal a second.',
      'Reveal 1 glass. 90% chance to reveal a second.',
    ],
    shortTag: 'Scout glass',
  },
  double_fist: {
    id: 'double_fist',
    name: 'Double-Fist',
    category: 'standard',
    endsCardPhase: true,
    baseReqs: [2, 14, 26, 38],
    levelDescriptions: [
      'Drink 2 glasses this turn. Ends card phase.',
      'Drink 2 glasses. 10% chance to halve total ABV.',
      'Drink 2 glasses. 25% chance to halve total ABV.',
      'Drink 2 glasses. 50% chance to halve total ABV.',
    ],
    shortTag: 'Drink 2 · Ends phase',
  },
  cool_off: {
    id: 'cool_off',
    name: 'Cool Off',
    category: 'standard',
    baseReqs: [2, 14, 26, 38],
    levelDescriptions: [
      'Lower current Intox by 8; reduce Max by 3.',
      'Lower current Intox by 8; reduce Max by 2.',
      'Lower current Intox by 8; reduce Max by 1.',
      'Lower current Intox by 10; reduce Max by 1.',
    ],
    shortTag: 'Sober up / Lower Max',
  },
  heaven_or_hell: {
    id: 'heaven_or_hell',
    name: 'Heaven or Hell',
    category: 'special',
    sourceDrink: 'lucifabsinthe',
    sinKey: 'prideful',
    needsGlassTarget: true,
    baseReqs: [2, 14, 26, 38],
    levelDescriptions: [
      'Flip a coin: turn 1 glass to Water (-3) or Hellspirytus (9).',
      'Flip a coin (50% spin speed): Water or Hellspirytus.',
      'Flip a coin (25% spin speed): Water or Hellspirytus.',
      'Flip a coin (10% spin speed): Water or Hellspirytus.',
    ],
    shortTag: 'Coin flip glass',
  },
  bell_of_confusion: {
    id: 'bell_of_confusion',
    name: 'Bell of Confusion',
    category: 'special',
    sourceDrink: 'belphemead',
    sinKey: 'slothful',
    endsCardPhase: true,
    baseReqs: [10, 22, 34, 46],
    levelDescriptions: [
      'Opponent drinks 2 glasses (50% fail). Ends card phase.',
      'Opponent drinks 2 glasses (30% fail). Ends card phase.',
      'Opponent drinks 2 glasses (10% fail). Ends card phase.',
      'Opponent drinks 2 glasses (Guaranteed). Ends card phase.',
    ],
    shortTag: 'Rival drinks 2 · Ends phase',
  },
  demons_blessing: {
    id: 'demons_blessing',
    name: "Demon's Blessing",
    category: 'special',
    sourceDrink: 'mammotreau',
    sinKey: 'greedy',
    needsGlassTarget: true,
    baseReqs: [10, 22, 34, 46],
    levelDescriptions: [
      'Multiply 1 glass ABV by ×2 (stacks up to 99).',
      'Multiply 1 glass ABV by ×3 (stacks up to 99).',
      'Multiply 1 glass ABV by ×4 (stacks up to 99).',
      'Multiply 1 glass ABV by ×5 (stacks up to 99).',
    ],
    shortTag: 'Multiply glass ABV',
  },
  breakthrough: {
    id: 'breakthrough',
    name: 'Breakthrough',
    category: 'special',
    sourceDrink: 'satavodka',
    sinKey: 'wrathful',
    needsGlassTarget: true,
    endsCardPhase: true,
    baseReqs: [2, 14, 26, 38],
    levelDescriptions: [
      'Smash 1 glass and skip drinking. Ends card phase.',
      'Smash 1 glass, skip drink; 50% chance for 1 Check next.',
      'Smash 1 glass, skip drink; gain 1 guaranteed Check next.',
      'Smash 1 glass, skip drink; gain 2 guaranteed Checks next.',
    ],
    shortTag: 'Smash & skip · Ends phase',
  },
  doping: {
    id: 'doping',
    name: 'Doping',
    category: 'special',
    sourceDrink: 'beelzebourbon',
    sinKey: 'gluttonous',
    baseReqs: [1, 13, 25, 37],
    levelDescriptions: [
      "Add 1 Demon's Liver (Lv.1, -1 ABV/glass) per glass drunk.",
      "Add 1 Demon's Liver (Lv.2, -2 ABV/glass) per glass drunk.",
      "Add 1 Demon's Liver (Lv.3, -3 ABV/glass) per glass drunk.",
      "Add 1 Demon's Liver (Lv.4, -4 ABV/glass) per glass drunk.",
    ],
    shortTag: 'Shield incoming ABV',
  },
  resetting_shot: {
    id: 'resetting_shot',
    name: 'Resetting Shot',
    category: 'special',
    sourceDrink: 'leviavit',
    sinKey: 'envious',
    baseReqs: [2, 14, 26, 38],
    levelDescriptions: [
      'Reroll all other Deception cards into random unlocked cards.',
      'Reroll hand; 25% chance to also gain a free Check.',
      'Reroll hand; 50% chance to also gain a free Check.',
      'Reroll hand; guaranteed free Check.',
    ],
    shortTag: 'Reroll hand',
  },
  pukey_kiss: {
    id: 'pukey_kiss',
    name: 'Pukey Kiss',
    category: 'special',
    sourceDrink: 'asmoretto',
    sinKey: 'lustful',
    endsCardPhase: true,
    baseReqs: [-4, -3, -2, -1], // Special: computed as playerMaxIntox - [4, 3, 2, 1]
    levelDescriptions: [
      'Transfer all ABV you drink this turn to rival. Clear hand (0 Checks).',
      'Transfer ABV to rival. Clear hand, leave 1 Check.',
      'Transfer ABV to rival. Clear hand, leave 2 Checks.',
      'Transfer ABV to rival. Clear hand, leave 3 Checks.',
    ],
    shortTag: 'Reflect ABV · Ends phase',
  },
  demons_liver: {
    id: 'demons_liver',
    name: "Demon's Liver",
    category: 'status',
    baseReqs: [0, 0, 0, 0],
    levelDescriptions: [
      'Passive: -1 ABV per glass for 2 turns.',
      'Passive: -2 ABV per glass for 2 turns.',
      'Passive: -3 ABV per glass for 2 turns.',
      'Passive: -4 ABV per glass for 2 turns.',
    ],
    shortTag: 'Passive defense',
  },
  bad_buzz: {
    id: 'bad_buzz',
    name: 'Bad Buzz',
    category: 'status',
    baseReqs: [0, 0, 0, 0],
    levelDescriptions: [
      'Passive curse: +1 ABV per glass for 2 turns.',
      'Passive curse: +2 ABV per glass for 2 turns.',
      'Passive curse: +3 ABV per glass for 2 turns.',
      'Passive curse: +4 ABV per glass for 2 turns.',
    ],
    shortTag: 'Passive curse',
  },
};

export const RULES: Record<RuleId, RuleDef> = {
  water_chaser: {
    id: 'water_chaser',
    name: 'Water Chaser',
    rerollCost: 50,
    shortLabel: 'Water (-3) added',
    description: 'Adds Water (-3 ABV) to the bottle pool.',
  },
  hellspirytus: {
    id: 'hellspirytus',
    name: 'Hellspirytus',
    rerollCost: 100,
    shortLabel: 'Hellspirytus (9) added',
    description: 'Adds Hellspirytus (9 ABV) to the bottle pool.',
  },
  sudden_death: {
    id: 'sudden_death',
    name: 'Sudden Death',
    rerollCost: 100,
    shortLabel: 'Only 5+ ABV bottles',
    description: 'Only bottles with 5 ABV or higher appear.',
  },
  armageddon: {
    id: 'armageddon',
    name: 'Armageddon',
    rerollCost: 200,
    shortLabel: 'Only Water & Hellspirytus',
    description: 'Only Water (-3) and Hellspirytus (9) appear.',
  },
  astaquila: {
    id: 'astaquila',
    name: 'Astaquila',
    rerollCost: 200,
    shortLabel: 'Halves rival & adds Astaquila',
    description: "Halves opponent's Intoxication and adds Astaquila with that ABV.",
  },
  double: {
    id: 'double',
    name: 'Double',
    rerollCost: 100,
    shortLabel: '2× ABV, coins & rule pace',
    description: 'Doubles all glass ABVs, coins earned/spent, and rule-change progress.',
  },
  triple: {
    id: 'triple',
    name: 'Triple',
    rerollCost: 100,
    shortLabel: '3× ABV & coins; rule next turn',
    description: 'Triples all glass ABVs and coins; triggers a rule change next turn.',
  },
  chaos_trick: {
    id: 'chaos_trick',
    name: 'Chaos Trick',
    rerollCost: 100,
    shortLabel: 'Randomizes your hand',
    description: "Randomizes every card in your hand (except Demon's Liver and Bad Buzz).",
  },
  brain_fog: {
    id: 'brain_fog',
    name: 'Brain Fog',
    rerollCost: 200,
    shortLabel: 'Cards require +20 Intox',
    description: 'Every card requires +20 Intoxication to play.',
  },
  limit: {
    id: 'limit',
    name: 'Limit',
    rerollCost: 200,
    shortLabel: 'One card type usable',
    description: 'Only one random card type in your hand can be used this turn.',
  },
  trick_tax: {
    id: 'trick_tax',
    name: 'Trick Tax',
    rerollCost: 200,
    shortLabel: '100 coins per card played',
    description: 'Playing a card costs 100 coins per card.',
  },
  hangover: {
    id: 'hangover',
    name: 'Hangover',
    rerollCost: 200,
    shortLabel: 'Adds Bad Buzz curse',
    description: 'Transforms a random card in your hand into Bad Buzz.',
  },
  demons_decree: {
    id: 'demons_decree',
    name: "Demon's Decree",
    rerollCost: 200,
    shortLabel: 'Drinks heal opponent',
    description: 'Drinks opponent consumes reduce her Intoxication instead of raising it.',
  },
  last_call: {
    id: 'last_call',
    name: 'Last Call',
    rerollCost: 300,
    shortLabel: 'Must win by Overkill (+10)',
    description: 'Opponent can only lose via Overkill (10+ over cap); normal win resets her to Max - 6.',
  },
  femmes_blessing: {
    id: 'femmes_blessing',
    name: "Femme's Blessing",
    rerollCost: 300,
    shortLabel: 'Drink higher ABV or -10 Max',
    description: "Your Max Intoxication drops by 10 unless you drink a strictly higher ABV glass than opponent's.",
  },
};

export const RULE_LIST: RuleDef[] = Object.values(RULES);

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

function buildAllSouls(): SoulDef[] {
  const souls: SoulDef[] = [];

  // 35 Sin Souls (7 sins × 5 tiers)
  for (const sin of SINS_META) {
    const bottle = DRINKS[sin.bottle];
    const card = CARDS[sin.card];
    for (let tier = 1; tier <= 5; tier++) {
      let effect = '';
      if (tier === 1) {
        effect = `Unlocks ${bottle.name} (${bottle.baseAbv} ABV) & ${card.name} card.`;
      } else if (tier <= 4) {
        effect = `Unlocks ${card.name} Lv.${tier} during duels.`;
      } else {
        effect = `Boosts ${bottle.name} spawn rate for the next round.`;
      }
      souls.push({
        id: `sin_${sin.key}_${tier}`,
        name: `${sin.label} Soul ${ROMAN[tier - 1]}`,
        category: 'sin',
        cost: 50,
        sinKey: sin.key,
        tier,
        effect,
        location: 'bar',
      });
    }
  }

  // 3 Lost Souls
  for (let tier = 1; tier <= 3; tier++) {
    souls.push({
      id: `lost_${tier}`,
      name: `Lost Soul ${ROMAN[tier - 1]}`,
      category: 'lost',
      cost: 50,
      tier,
      effect: `Upgrades Check, Double-Fist & Cool Off to Lv.${tier + 1}.`,
      location: 'bar',
    });
  }

  // 7 Virtue Souls
  const virtues = [
    ['benevolent', 'Benevolent Soul'],
    ['hopeful', 'Hopeful Soul'],
    ['faithful', 'Faithful Soul'],
    ['just', 'Just Soul'],
    ['prudent', 'Prudent Soul'],
    ['courageous', 'Courageous Soul'],
    ['disciplined', 'Disciplined Soul'],
  ] as const;
  for (const [key, name] of virtues) {
    souls.push({
      id: `virtue_${key}`,
      name,
      category: 'virtue',
      cost: 50,
      effect: 'Grants +5 Max Intoxication permanently for the run.',
      location: 'bar',
    });
  }

  // 4 Single-Round Souls
  souls.push(
    {
      id: 'blessed_soul',
      name: 'Blessed Soul',
      category: 'single_round',
      cost: 50,
      effect: 'Next round: +1 starting card & -3 card Intoxication req.',
      location: 'bar',
    },
    {
      id: 'drunkards_soul',
      name: "Drunkard's Soul",
      category: 'single_round',
      cost: 50,
      effect: 'Next round: +6 Max Intoxication.',
      location: 'bar',
    },
    {
      id: 'misers_soul',
      name: "Miser's Soul",
      category: 'single_round',
      cost: 50,
      effect: 'Next round: 2× coins earned.',
      location: 'bar',
    },
    {
      id: 'intolerants_soul',
      name: "Intolerant's Soul",
      category: 'single_round',
      cost: 50,
      effect: 'Next round: +1 free drink Change per turn.',
      location: 'bar',
    },
  );

  // 3 Cursed Souls
  const cursedBonuses = [5, 8, 12];
  for (let tier = 1; tier <= 3; tier++) {
    souls.push({
      id: `cursed_${tier}`,
      name: `Cursed Soul ${ROMAN[tier - 1]}`,
      category: 'cursed',
      cost: 10,
      tier,
      effect: `+${cursedBonuses[tier - 1]} Max Intoxication and +1 free Change per turn.`,
      location: 'restroom',
    });
  }

  // 2 Key Souls
  souls.push(
    {
      id: 'silver_soul',
      name: 'Silver Soul',
      category: 'key',
      cost: 0,
      effect: 'Grants the Silver Key (Story Level 1 mirror after 3 wins).',
      location: 'mirror',
    },
    {
      id: 'golden_soul',
      name: 'Golden Soul',
      category: 'key',
      cost: 0,
      effect: 'Grants the Golden Key (Story Level 2 mirror after 3 wins).',
      location: 'mirror',
    },
  );

  return souls;
}

export const ALL_SOULS: SoulDef[] = buildAllSouls(); // Exactly 54 souls

export const ENDINGS: Record<EndingId, EndingDef> = {
  perdition: {
    id: 'perdition',
    number: 1,
    title: 'Perdition',
    type: 'Bad End',
    summary: 'Your final candle gutters out into smoke.',
    requirement: 'Lose a match with 0 Candles left.',
    epilogue: 'Without a flame left to guide you back from the floor, the tavern absorbs your tab forever. Your glass is refilled before the darkness finishes settling.',
  },
  cocytus: {
    id: 'cocytus',
    number: 2,
    title: 'Cocytus',
    type: 'Bad End',
    summary: 'You lingered in the cold marble restroom too long.',
    requirement: 'Lose with Candles left, then give in while exploring the restroom.',
    epilogue: 'Water runs freezing in the tarnished basin. You rest your forehead on the cool porcelain and realize the music from the bar has stopped.',
  },
  darling_died: {
    id: 'darling_died',
    number: 3,
    title: 'Darling Died',
    type: 'Bad End',
    summary: 'A violent Overkill sent you tumbling down the stairs.',
    requirement: 'Lose by Overkill (10+ over cap) with a Candle left, then trigger the stair fall.',
    epilogue: 'The brass handrail slips from your dizzy grip on the return from the restroom. Everything spins in amber and crimson until silence claims the stairwell.',
  },
  self_pollution: {
    id: 'self_pollution',
    number: 4,
    title: 'Self-Pollution',
    type: 'Bad End',
    summary: 'You cooled yourself into nothingness.',
    requirement: 'Use Cool Off until Max Intoxication drops to 0 or less, then pick a glass.',
    epilogue: 'Trying so hard to stay sober, you hollowed out your own tolerance completely. Even an empty glass is enough to tip you over the edge.',
  },
  pandoras_box: {
    id: 'pandoras_box',
    number: 5,
    title: "Pandora's Box",
    type: 'Bad End',
    summary: 'You looked into all three forbidden paintings.',
    requirement: "Inspect all three paintings (bar, restroom, and private room) despite warnings.",
    epilogue: 'The third canvas blinks back at you. Memories that never belonged to your tab flood the room, and the bartender smiles knowing you cannot unsee them.',
  },
  im_in: {
    id: 'im_in',
    number: 6,
    title: "I'm In",
    type: 'Bad End',
    summary: 'The three Cursed Souls dragged the door wide.',
    requirement: 'Collect all 3 Cursed Souls and choose "I want to open the door" on Story Level 3.',
    epilogue: 'You turn the brass knob with blackened fingers. Whatever waits beyond the threshold greets you by your real name and pulls you gently inside.',
  },
  riveder_le_stelle: {
    id: 'riveder_le_stelle',
    number: 7,
    title: 'Rivéder le Stelle',
    type: 'True End?',
    summary: 'Silver and Gold unlocked a sky full of borrowed stars.',
    requirement: 'Collect Silver & Golden Keys (without all 3 Cursed Souls) and open the door.',
    epilogue: 'Twin keys chime against the lock. Cold night air rushes into the mahogany room, carrying the faint shimmer of stars above the city—real or exquisitely painted.',
  },
  hell_within_you: {
    id: 'hell_within_you',
    number: 8,
    title: 'Behold, Hell is Within You',
    type: 'Bad End',
    summary: 'You tried to close Hell empty-handed.',
    requirement: 'Choose "I want to close Hell" on Level 3 without the Goddess Fragment (or fear the pain).',
    epilogue: 'Without the Fragment to anchor your will, the tavern folds inward like a coaster soaked through. There is no door left because the bar was built inside you.',
  },
  lussuria: {
    id: 'lussuria',
    number: 9,
    title: 'Lussuria',
    type: 'Secret/Bad End',
    summary: 'Three nights behind the velvet curtain sealed your devotion.',
    requirement: 'Win by Overkill on Story Level 3/4 three separate times and visit the private room each night.',
    epilogue: 'Every night after a crushing win, the private room felt warmer and the door felt farther away. On the third night, you stop looking for the exit entirely.',
  },
  goddess_regained: {
    id: 'goddess_regained',
    number: 10,
    title: 'Goddess Regained',
    type: 'True End',
    summary: 'You drank the final glass holding the Goddess Fragment.',
    requirement: 'Win a match after Pukey Kiss (Goddess Fragment), choose "Close Hell" -> "Swallow the pain", beat Level 4 (3 wins), and drink the final glass with the Fragment.',
    epilogue: 'The last coupe shatters into golden light. Stripped of her infernal mask, she sets down the shaker, exhales a century of smoke, and meets the dawn with you.',
  },
  paradise_lost: {
    id: 'paradise_lost',
    number: 11,
    title: 'Paradise Lost',
    type: 'Happy End',
    summary: 'You raised one last toast and unlocked 99 Showdowns in Hell.',
    requirement: 'Reach the final glass on Level 4 without the Goddess Fragment (or choose Keep Toasting).',
    epilogue: 'Laughter rings over clinking crystal. Hell stays open for one more eternal round—and 99 Showdowns await anyone still thirsty.',
  },
};

export const ENDING_LIST: EndingDef[] = Object.values(ENDINGS).sort((a, b) => a.number - b.number);

export const PAINTING_LORE: Record<'bar' | 'restroom' | 'private_room', { title: string; text: string }> = {
  bar: {
    title: 'Painting Behind the Bar',
    text: 'A golden chandelier hangs over an empty banquet table. Someone etched a single word beneath the frame: "Stay."',
  },
  restroom: {
    title: 'Restroom Painting',
    text: 'A tarnished mirror depicts two glasses—one full of amber fire, one of pale water. Neither casts a reflection.',
  },
  private_room: {
    title: 'Private Room Painting',
    text: 'An unblinking portrait of a mortal who won the final toast and forgot the way upstairs. Faint laughter vibrates in the oil.',
  },
};

export const DIALOGUE_LINES = {
  pour: [
    'Three pours on the wood. Lock in, or blink and swap them.',
    'Careful now—first Change is on the house.',
    'Pick your poison before the candles dip lower.',
  ],
  shuffle: [
    'Watch the wrists, darling. No peeking.',
    'Round and round the coasters go.',
  ],
  playerDrinkSafe: [
    'Smooth pour. Still standing?',
    'A polite sip. My turn to gamble.',
  ],
  playerDrinkHeavy: [
    'Oh, that one had teeth. Feeling dizzy?',
    'Hear that buzz? That is the house winning.',
  ],
  opponentDrinkHeavy: [
    'Ngh—fine, you poured a live grenade.',
    'Hot damn! Who spiked my coupe?',
  ],
  opponentRule: [
    'Three glasses down. Time to bend the house rules.',
    'Let us make this round properly unfair.',
  ],
  win: [
    'Okay, okay… you out-drank the bartender.',
    'Whoa, the room is spinning. Take your coins.',
  ],
  overkill: [
    'WAIT—TOO MUCH! *hic* ...Meet me behind the curtain later.',
    'Overkill! The chandelier just split in two!',
  ],
  loss: [
    'Down you go. Restroom is down the hall on the left.',
    'Another candle snuffed. Pace yourself next time.',
  ],
};
