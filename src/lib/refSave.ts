import { createInitialDuel, hydrateSave } from '../game/rules';
import type { AppScreen, DuelState, GifAssetMap, PersistentSave } from '../game/types';

export const REF_FORMAT_ID = 'drunken-gif-reflux-ref';
export const REF_FILE_EXTENSION = '.ref';
export const REF_FORMAT_VERSION = 1;

export interface RefSavePayload {
  format: typeof REF_FORMAT_ID;
  version: number;
  savedAt: string;
  label?: string;
  save: PersistentSave;
  duel: DuelState | null;
  screen: AppScreen;
  gifAssets?: Partial<GifAssetMap>;
}

const VALID_SCREENS: AppScreen[] = [
  'title',
  'duel',
  'explore_bar',
  'explore_restroom',
  'ending',
  'final_glass',
];

function sanitizeGifAssets(raw: unknown): GifAssetMap | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const src = raw as Record<string, unknown>;
  const safeStr = (v: unknown): string | null =>
    typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('https://'))
      ? v
      : null;
  return {
    idle: safeStr(src.idle),
    tipsy: safeStr(src.tipsy),
    drunk: safeStr(src.drunk),
    smug: safeStr(src.smug),
    player: safeStr(src.player),
  };
}

function isValidDuelState(raw: unknown): raw is DuelState {
  if (!raw || typeof raw !== 'object') return false;
  const d = raw as Record<string, unknown>;
  return (
    typeof d.turn === 'number' &&
    typeof d.phase === 'string' &&
    Array.isArray(d.glasses) &&
    Array.isArray(d.hand) &&
    typeof d.playerIntox === 'number' &&
    typeof d.playerMaxIntox === 'number' &&
    typeof d.opponentIntox === 'number' &&
    typeof d.opponentMaxIntox === 'number'
  );
}

export function buildRefPayload(params: {
  save: PersistentSave;
  duel: DuelState | null;
  screen: AppScreen;
  gifAssets?: GifAssetMap;
  includeGifs?: boolean;
  label?: string;
}): RefSavePayload {
  const payload: RefSavePayload = {
    format: REF_FORMAT_ID,
    version: REF_FORMAT_VERSION,
    savedAt: new Date().toISOString(),
    label: params.label,
    save: params.save,
    duel: params.duel,
    screen: params.screen === 'ending' ? 'explore_bar' : params.screen,
  };
  if (params.includeGifs && params.gifAssets) {
    payload.gifAssets = { ...params.gifAssets };
  }
  return payload;
}

export function serializeRefFile(payload: RefSavePayload): string {
  return JSON.stringify(payload, null, 2);
}

export function parseRefFile(
  rawText: string,
): { ok: true; payload: RefSavePayload } | { ok: false; error: string } {
  if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'The selected .ref file is empty.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid .ref file: could not parse saved data.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Invalid .ref file format.' };
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.format !== REF_FORMAT_ID) {
    return {
      ok: false,
      error: 'Unrecognized .ref file. Choose a Drunken Gif Reflux backup file.',
    };
  }
  if (typeof obj.version !== 'number' || obj.version > REF_FORMAT_VERSION) {
    return {
      ok: false,
      error: 'Unsupported .ref save version.',
    };
  }
  const safeSave = hydrateSave(obj.save);
  const safeScreen: AppScreen =
    typeof obj.screen === 'string' && VALID_SCREENS.includes(obj.screen as AppScreen)
      ? (obj.screen as AppScreen)
      : 'duel';
  const safeDuel = isValidDuelState(obj.duel) ? obj.duel : createInitialDuel(safeSave);
  const safeGifs = sanitizeGifAssets(obj.gifAssets);
  const savedAt =
    typeof obj.savedAt === 'string' && !Number.isNaN(Date.parse(obj.savedAt))
      ? obj.savedAt
      : new Date().toISOString();

  return {
    ok: true,
    payload: {
      format: REF_FORMAT_ID,
      version: REF_FORMAT_VERSION,
      savedAt,
      label: typeof obj.label === 'string' ? obj.label.slice(0, 48) : undefined,
      save: safeSave,
      duel: safeDuel,
      screen: safeScreen,
      gifAssets: safeGifs,
    },
  };
}

export function buildRefFilename(characterName: string): string {
  const slug = characterName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24) || 'save';
  const date = new Date().toISOString().slice(0, 10);
  return `drunken-gif-reflux-${slug}-${date}${REF_FILE_EXTENSION}`;
}

export function downloadRefFile(payload: RefSavePayload): void {
  const text = serializeRefFile(payload);
  const blob = new Blob([text], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = buildRefFilename(payload.save.characterName);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatSavedTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
