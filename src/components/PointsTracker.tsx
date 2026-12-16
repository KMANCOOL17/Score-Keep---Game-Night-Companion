import { useState } from 'react';
import { Plus, Trash2, Dices } from 'lucide-react';
import { PlayerDot } from './Bits';
import type { Player, Score } from '@/lib/types';

interface Props {
  players: Player[];
  scores: Score[];
  onAddScore: (playerId: string, value: number, label: string, category: string) => Promise<void>;
  onDeleteScore: (id: string) => Promise<void>;
}

export default function PointsTracker({ players, scores, onAddScore, onDeleteScore }: Props) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(players.map((p) => [p.id, ''])),
  );
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const addFor = async (playerId: string) => {
    const raw = values[playerId]?.trim();
    if (!raw) return;
    const parsed = raw.startsWith('-') ? -parseInt(raw.slice(1), 10) : parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed === 0) return;
    setBusy(true);
    try {
      await onAddScore(playerId, parsed, note.trim(), 'points');
      setValues((v) => ({ ...v, [playerId]: '' }));
    } finally {
      setBusy(false);
    }
  };

  const saveRound = async () => {
    let did = false;
    for (const p of players) {
      const raw = values[p.id]?.trim();
      if (!raw) continue;
      const parsed = raw.startsWith('-') ? -parseInt(raw.slice(1), 10) : parseInt(raw, 10);
      if (!Number.isFinite(parsed) || parsed === 0) continue;
      await onAddScore(p.id, parsed, note.trim(), 'points');
      did = true;
    }
    if (did) {
      setValues(Object.fromEntries(players.map((p) => [p.id, ''])));
      setNote('');
    }
  };

  const anyValue = players.some((p) => values[p.id]?.trim());
  const recent = [...scores].reverse().slice(0, 12);

  return (
    <div className="space-y-4">
      <div className="panel p-4">
        <div className="flex items-center gap-2">
          <Dices size={18} className="text-gold-400" />
          <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
            Round scoring
          </h3>
        </div>

        <div className="mt-3 space-y-2">
          {players.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-xl bg-felt-950/40 p-2.5">
              <PlayerDot colorName={p.color} />
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <input
                aria-label={`Points for ${p.name}`}
                inputMode="numeric"
                pattern="[0-9-]*"
                placeholder="0"
                value={values[p.id] ?? ''}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9-]/g, '');
                  setValues((prev) => ({ ...prev, [p.id]: v }));
                }}
                className="w-24 rounded-lg border-2 border-felt-700 bg-felt-950/80 px-3 py-2 text-right
                  text-base font-bold tabular-nums text-cream-50 outline-none transition-colors focus:border-gold-400"
              />
              <button
                onClick={() => addFor(p.id)}
                disabled={busy || !values[p.id]?.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-felt-950 shadow-token transition active:translate-y-0.5 active:shadow-none disabled:opacity-40"
                aria-label={`Add points for ${p.name}`}
              >
                <Plus size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            aria-label="Round label"
            placeholder="Label (optional, e.g. Round 3)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="input-field flex-1"
          />
          <button
            onClick={saveRound}
            disabled={busy || !anyValue}
            className="btn-primary whitespace-nowrap !px-4"
          >
            Save round
          </button>
        </div>
      </div>

      <div className="panel p-4">
        <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
          History
        </h3>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-cream-200/50">
            Nothing logged yet — scores will appear here as you add them.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-felt-700/60">
            {recent.map((s) => {
              const p = players.find((pl) => pl.id === s.player_id);
              return (
                <li key={s.id} className="flex items-center gap-2.5 py-2.5 text-sm">
                  <PlayerDot colorName={p?.color ?? 'red'} size="sm" />
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-bold">{p?.name ?? '?'}</span>
                    {s.label && <span className="text-cream-200/60"> · {s.label}</span>}
                  </span>
                  <span
                    className={`shrink-0 font-bold tabular-nums ${
                      s.value >= 0 ? 'text-emerald-300' : 'text-brick-300'
                    }`}
                  >
                    {s.value >= 0 ? '+' : '−'}
                    {Math.abs(s.value)}
                  </span>
                  <button
                    onClick={() => onDeleteScore(s.id)}
                    className="shrink-0 rounded-lg p-2 text-cream-200/40 transition active:bg-brick-900/40 active:text-brick-300"
                    aria-label="Delete entry"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
