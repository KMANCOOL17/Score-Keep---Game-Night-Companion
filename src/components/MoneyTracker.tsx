import { useState } from 'react';
import { Minus, Plus, Trash2, HandCoins } from 'lucide-react';
import { PlayerDot } from './Bits';
import type { Player, Score } from '@/lib/types';

interface Props {
  players: Player[];
  scores: Score[];
  onAddScore: (playerId: string, value: number, label: string, category: string) => Promise<void>;
  onDeleteScore: (id: string) => Promise<void>;
}

export default function MoneyTracker({ players, scores, onAddScore, onDeleteScore }: Props) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>(players[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const activePlayer = players.find((p) => p.id === selectedPlayer) ?? players[0];

  const submit = async (sign: 1 | -1) => {
    const n = Math.abs(parseInt(amount, 10));
    if (!activePlayer || !Number.isFinite(n) || n === 0) return;
    setBusy(true);
    try {
      await onAddScore(activePlayer.id, sign * n, note.trim(), 'cash');
      setAmount('');
      setNote('');
    } finally {
      setBusy(false);
    }
  };

  const recent = [...scores].reverse().slice(0, 12);

  return (
    <div className="space-y-4">
      <div className="panel p-4">
        <div className="flex items-center gap-2">
          <HandCoins size={18} className="text-gold-400" />
          <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
            Money
          </h3>
        </div>

        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {players.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPlayer(p.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition-all active:scale-95 ${
                p.id === activePlayer?.id
                  ? 'border-gold-400 bg-gold-400/15 text-white'
                  : 'border-felt-700 text-cream-200/70'
              }`}
            >
              <PlayerDot colorName={p.color} size="sm" />
              {p.name}
            </button>
          ))}
        </div>

        <input
          aria-label="Amount"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="Amount (e.g. 1500)"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
          className="input-field mt-3 !py-3 text-center !text-xl font-bold tabular-nums"
        />
        <input
          aria-label="Note"
          placeholder="Note (rent, salary, fine…)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="input-field mt-2"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => submit(1)}
            disabled={busy || !amount}
            className="btn-primary !py-3 !text-base"
          >
            <Plus size={20} /> Receive
          </button>
          <button
            onClick={() => submit(-1)}
            disabled={busy || !amount}
            className="btn-secondary !bg-brick-700 !py-3 !text-base active:!bg-brick-600"
          >
            <Minus size={20} /> Pay
          </button>
        </div>
      </div>

      <div className="panel p-4">
        <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
          Cash on hand
        </h3>
        <ul className="mt-3 space-y-2">
          {players.map((p) => {
            const total = scores
              .filter((s) => s.player_id === p.id)
              .reduce((a, s) => a + s.value, 0);
            return (
              <li key={p.id} className="flex items-center gap-2 rounded-xl bg-felt-950/40 px-3 py-2.5">
                <PlayerDot colorName={p.color} size="sm" />
                <span className="flex-1 truncate text-sm font-bold">{p.name}</span>
                <span
                  className={`font-display text-lg tabular-nums ${
                    total >= 0 ? 'text-emerald-300' : 'text-brick-300'
                  }`}
                >
                  ${total.toLocaleString()}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="panel p-4">
        <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
          History
        </h3>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-cream-200/50">
            No transactions yet — record the first payment above.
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
                    {s.value >= 0 ? '+' : '−'}${Math.abs(s.value).toLocaleString()}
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
