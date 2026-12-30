import { useRef, useState } from 'react';
import { X, Save, FolderOpen, Download, Upload, ShieldCheck, RotateCcw } from 'lucide-react';
import { getPlayerLevel } from '../game/rules';
import { formatSavedTimestamp, type RefSavePayload } from '../lib/refSave';

interface SaveDataModalProps {
  open: boolean;
  onClose: () => void;
  autoSaveEnabled: boolean;
  onToggleAutoSave: (enabled: boolean) => void;
  lastAutoSavedAt: string | null;
  manualSlot: RefSavePayload | null;
  backupSlot: RefSavePayload | null;
  onSaveManual: () => void;
  onLoadManual: () => void;
  onCreateBackup: () => void;
  onRestoreBackup: () => void;
  onExportRef: (includeGifs: boolean) => void;
  onImportRefFile: (file: File) => Promise<void>;
}

function SlotMeta({ payload }: { payload: RefSavePayload | null }) {
  if (!payload) {
    return <span className="text-[11px] text-[#89667b]">Empty slot</span>;
  }
  const lv = getPlayerLevel(payload.save.xp);
  return (
    <span className="text-[11px] text-[#c4a3b6] font-mono-num">
      Lv.{lv} · {payload.save.coins}g · Story {payload.save.storyLevel}
      {payload.duel ? ` · Turn ${payload.duel.turn}` : ''} · {formatSavedTimestamp(payload.savedAt)}
    </span>
  );
}

export function SaveDataModal({
  open,
  onClose,
  autoSaveEnabled,
  onToggleAutoSave,
  lastAutoSavedAt,
  manualSlot,
  backupSlot,
  onSaveManual,
  onLoadManual,
  onCreateBackup,
  onRestoreBackup,
  onExportRef,
  onImportRefFile,
}: SaveDataModalProps) {
  const [includeGifs, setIncludeGifs] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setFeedback(null);
    try {
      await onImportRefFile(file);
      setFeedback({ kind: 'ok', text: `Restored backup from "${file.name}".` });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not import .ref file.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-data-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060406]/85"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto glass-scrollbar rounded-xl bg-[#140b11] border border-[#f472b6]/40 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#140b11] border-b border-[#f472b6]/20">
          <div>
            <h2 id="save-data-title" className="font-display text-xl font-semibold text-[#fdf2f8]">
              Save &amp; Backup Data
            </h2>
            <p className="text-xs text-[#c4a3b6] mt-0.5">
              Auto-save locally, manage backup slots, or export/import portable <span className="font-mono-num text-[#fbcfe8]">.ref</span> files.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Save Data"
            className="p-2 rounded-lg border border-[#f472b6]/25 text-[#fbcfe8] hover:bg-[#281522] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {feedback && (
            <div
              role="status"
              className={[
                'rounded-lg px-4 py-2.5 text-xs border',
                feedback.kind === 'ok'
                  ? 'bg-[#21121d] border-[#f472b6]/50 text-[#fbcfe8]'
                  : 'bg-[#3c1428] border-[#db2777]/70 text-[#ff99c8]',
              ].join(' ')}
            >
              {feedback.text}
            </div>
          )}

          {/* Auto-Save row */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0d080c] border border-[#f472b6]/20">
            <div>
              <div className="text-sm font-semibold text-[#fdf2f8]">Auto Save</div>
              <div className="text-[11px] text-[#c4a3b6] font-mono-num mt-0.5">
                Last auto-saved: {formatSavedTimestamp(lastAutoSavedAt)}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoSaveEnabled}
              onClick={() => {
                onToggleAutoSave(!autoSaveEnabled);
                setFeedback({
                  kind: 'ok',
                  text: !autoSaveEnabled ? 'Auto Save enabled.' : 'Auto Save paused.',
                });
              }}
              className={[
                'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                autoSaveEnabled
                  ? 'bg-[#f472b6] text-[#0d080c]'
                  : 'bg-[#20111b] border border-[#f472b6]/30 text-[#c4a3b6]',
              ].join(' ')}
            >
              {autoSaveEnabled ? 'Auto Save: ON' : 'Auto Save: OFF'}
            </button>
          </div>

          {/* Manual Save / Load slot */}
          <div className="p-4 rounded-xl bg-[#0d080c] border border-[#f472b6]/20 space-y-3">
            <div className="flex flex-col gap-0.5">
              <div className="text-sm font-semibold text-[#fdf2f8]">Manual Save Slot</div>
              <SlotMeta payload={manualSlot} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onSaveManual();
                  setFeedback({ kind: 'ok', text: 'Game saved to Manual Save Slot.' });
                }}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save Data</span>
              </button>
              <button
                type="button"
                disabled={!manualSlot}
                onClick={() => {
                  onLoadManual();
                  setFeedback({ kind: 'ok', text: 'Loaded Manual Save Slot.' });
                }}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#251420] border border-[#f472b6]/35 text-[#fbcfe8] text-xs font-semibold hover:bg-[#33192a] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Load Data</span>
              </button>
            </div>
          </div>

          {/* Local Backup Snapshot */}
          <div className="p-4 rounded-xl bg-[#0d080c] border border-[#f472b6]/20 space-y-3">
            <div className="flex flex-col gap-0.5">
              <div className="text-sm font-semibold text-[#fdf2f8]">Local Rollback Backup</div>
              <SlotMeta payload={backupSlot} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onCreateBackup();
                  setFeedback({ kind: 'ok', text: 'Local backup snapshot created.' });
                }}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#20111b] border border-[#f472b6]/30 text-[#fdf2f8] text-xs font-medium hover:bg-[#2d1726] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Backup Data</span>
              </button>
              <button
                type="button"
                disabled={!backupSlot}
                onClick={() => {
                  onRestoreBackup();
                  setFeedback({ kind: 'ok', text: 'Restored local backup snapshot.' });
                }}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#20111b] border border-[#f472b6]/30 text-[#fbcfe8] text-xs font-medium hover:bg-[#2d1726] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Backup</span>
              </button>
            </div>
          </div>

          {/* Portable .ref File Export / Import */}
          <div className="p-4 rounded-xl bg-[#1a0d16] border border-[#f472b6]/35 space-y-3">
            <div>
              <div className="text-sm font-semibold text-[#fdf2f8]">Portable .ref Save File</div>
              <p className="text-[11px] text-[#c4a3b6] mt-0.5">
                Export your complete run, unlocks, endings, and current duel as a <span className="font-mono-num text-[#fbcfe8]">.ref</span> file, or restore from one.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#ebd5e2] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeGifs}
                onChange={(e) => setIncludeGifs(e.target.checked)}
                className="accent-[#f472b6] w-3.5 h-3.5"
              />
              <span>Include custom GIF portraits in exported .ref file</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onExportRef(includeGifs);
                  setFeedback({ kind: 'ok', text: 'Exported .ref save file.' });
                }}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#f472b6] text-[#0d080c] text-xs font-semibold hover:bg-[#fbcfe8] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export .ref</span>
              </button>

              <input
                ref={fileRef}
                type="file"
                accept=".ref,application/json,application/octet-stream"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleFileSelect(file);
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#281522] border border-[#f472b6]/45 text-[#fbcfe8] text-xs font-semibold hover:bg-[#361a2c] disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{busy ? 'Importing...' : 'Backup from .ref'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
