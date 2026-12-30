import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialDuel, createInitialSave } from '../game/rules';
import {
  REF_FORMAT_ID,
  buildRefFilename,
  buildRefPayload,
  parseRefFile,
  serializeRefFile,
} from './refSave';

test('round-trips .ref payload with save, duel, screen, and optional custom GIFs', () => {
  const save = createInitialSave();
  save.coins = 420;
  save.characterName = 'Crimson Queen';
  save.purchasedSouls = ['sin_prideful_1', 'lost_1'];
  const duel = createInitialDuel(save);
  duel.turn = 3;
  duel.playerIntox = 6;
  duel.opponentIntox = 11;

  const payload = buildRefPayload({
    save,
    duel,
    screen: 'duel',
    includeGifs: true,
    label: 'Manual slot',
    gifAssets: {
      idle: 'https://media1.tenor.com/m/bDgHy1jjuQUAAAAd/femme-soule-soule.gif',
      tipsy: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      drunk: null,
      smug: null,
      player: null,
    },
  });

  const text = serializeRefFile(payload);
  const parsed = parseRefFile(text);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.payload.format, REF_FORMAT_ID);
  assert.equal(parsed.payload.save.coins, 420);
  assert.equal(parsed.payload.save.characterName, 'Crimson Queen');
  assert.deepEqual(parsed.payload.save.purchasedSouls, ['sin_prideful_1', 'lost_1']);
  assert.equal(parsed.payload.duel?.turn, 3);
  assert.equal(parsed.payload.duel?.opponentIntox, 11);
  assert.equal(parsed.payload.screen, 'duel');
  assert.equal(
    parsed.payload.gifAssets?.idle,
    'https://media1.tenor.com/m/bDgHy1jjuQUAAAAd/femme-soule-soule.gif',
  );
  assert.ok(parsed.payload.gifAssets?.tipsy?.startsWith('data:image/gif;'));
});

test('rejects empty, malformed, or wrong-format .ref files cleanly', () => {
  assert.equal(parseRefFile('').ok, false);
  assert.equal(parseRefFile('{not valid json').ok, false);
  assert.equal(parseRefFile(JSON.stringify({ format: 'other-game', version: 1 })).ok, false);
  assert.equal(
    parseRefFile(JSON.stringify({ format: REF_FORMAT_ID, version: 99, save: {} })).ok,
    false,
  );
});

test('sanitizes unsafe gif urls and clamps coins during .ref import', () => {
  const raw = JSON.stringify({
    format: REF_FORMAT_ID,
    version: 1,
    savedAt: '2026-12-29T22:45:00.000Z',
    save: { coins: 9999, xp: -50, characterName: 'Test' },
    duel: null,
    screen: 'duel',
    gifAssets: { idle: 'javascript:alert(1)', tipsy: 'http://insecure.example/a.gif' },
  });
  const parsed = parseRefFile(raw);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.payload.save.coins, 999);
  assert.equal(parsed.payload.save.xp, 0);
  assert.equal(parsed.payload.gifAssets?.idle, null);
  assert.equal(parsed.payload.gifAssets?.tipsy, null);
});

test('builds clean .ref export filenames', () => {
  const name = buildRefFilename('Femme Soule!!');
  assert.ok(name.endsWith('.ref'));
  assert.ok(name.includes('femme-soule'));
});
