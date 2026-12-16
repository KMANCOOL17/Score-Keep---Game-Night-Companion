import { useState } from 'react';
import { Building2, Dice5, Sparkles, Play, Trash2, Users, ChevronRight } from 'lucide-react';
import type { Game, GameType, Player } from '@/lib/types';
import { GAME_TYPE_META } from '@/lib/types';

const TYPE_ICON = { monopoly: Building2, yahtzee: Dice5, generic: Sparkles } as const;

interface Props {
  games: (Game & { players: Player[] })[];
  onCreate: (name: string, type: GameType, playerNames: string[]) => Promise<void>;
  onOpen: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
}

export default function Lobby({ games, onCreate, onOpen, onDelete }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<GameType>('generic');
  const [playerNames, setPlayerNames] = useState<string[]>(['', '']);
  const [creating, setCreating] = useState(false);

  const setPlayerName = (i: number, v: string) =>
    setPlayerNames((prev) => prev.map((p, idx) => (idx === i ? v : p)));

  const create = async () => {
    const trimmed = name.trim() || 'Game Night';
    const players = playerNames.map((p) => p.trim()).filter(Boolean);
    if (players.length < 2) return;
    setCreating(true);
    try {
      await onCreate(trimmed, type, players);
      setName('');
      setPlayerNames(['', '']);
      setType('generic');
    } finally {
      setCreating(false);
    }
  };

  const filledPlayers = playerNames.filter((p) => p.trim()).length;

  return (
    <div className="mx-auto min-h-screen px-4">
      <header className="safe-top pt-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gold-300">
          <Dice5 size={14} /> Game night companion
        </p>
        <h1 className="mt-4 text-4xl text-cream-50">
          Score <span className="text-gold-400">Keep</span>
        </h1>
        <p className="mt-2 text-cream-200/70">
          Keep the score, not the argument.
        </p>
      </header>

      <section className="panel mt-6 p-4">
        <h2 className="text-xl text-gold-300">New game</h2>

        <input
          aria-label="Game name"
          placeholder="Game name (e.g. Friday night)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input-field mt-3"
        />

        <div className="mt-4 grid grid-cols-3 gap-2">
          {(Object.keys(GAME_TYPE_META) as GameType[]).map((t) => {
            const Icon = TYPE_ICON[t];
            const active = type === t;
            return (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all active:scale-95 ${
                  active
                    ? 'border-gold-400 bg-gold-400/10'
                    : 'border-felt-700'
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    active ? 'bg-gold-400 text-felt-950' : 'bg-felt-700 text-cream-200/70'
                  }`}
                >
                  <Icon size={20} />
                </span>
                <span className={`text-xs font-bold ${active ? 'text-gold-300' : 'text-cream-200/70'}`}>
                  {GAME_TYPE_META[t].title}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-cream-200/50">{GAME_TYPE_META[type].description}</p>

        <p className="mt-4 text-sm font-bold text-cream-200/80">Players (2–6)</p>
        <div className="mt-2 space-y-2">
          {playerNames.map((p, i) => (
            <input
              key={i}
              aria-label={`Player ${i + 1} name`}
              placeholder={`Player ${i + 1}${i < 2 ? '' : ' (optional)'}`}
              value={p}
              onChange={(e) => setPlayerName(i, e.target.value)}
              className="input-field"
            />
          ))}
        </div>
        {playerNames.length < 6 && (
          <button
            onClick={() => setPlayerNames((prev) => [...prev, ''])}
            className="btn-ghost mt-2 w-full !py-2 text-sm"
          >
            Add another player
          </button>
        )}

        <button
          onClick={create}
          disabled={creating || filledPlayers < 2}
          className="btn-primary mt-4 w-full !py-3.5 text-lg"
        >
          <Play size={20} /> Start game
        </button>
      </section>

      <section className="mt-8 pb-12">
        <h2 className="text-xl text-gold-300">Your games</h2>
        {games.length === 0 ? (
          <div className="panel mt-3 p-8 text-center">
            <Dice5 size={40} className="mx-auto text-cream-200/30" />
            <p className="mt-3 font-bold text-cream-200/70">No games yet</p>
            <p className="mt-1 text-sm text-cream-200/50">
              Create your first game above and it will live here.
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {games.map((g) => {
              const Icon = TYPE_ICON[g.game_type] ?? Sparkles;
              return (
                <li key={g.id} className="panel flex items-center gap-3 p-3">
                  <button
                    onClick={() => onOpen(g.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300">
                      <Icon size={22} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg leading-tight text-cream-50">
                        {g.name}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-cream-200/60">
                        <Users size={12} /> {g.players.length} player
                        {g.players.length === 1 ? '' : 's'} ·{' '}
                        {GAME_TYPE_META[g.game_type]?.title ?? g.game_type}
                      </span>
                    </span>
                    <ChevronRight size={20} className="shrink-0 text-cream-200/40" />
                  </button>
                  <button
                    onClick={() => onDelete(g.id)}
                    className="rounded-lg p-2.5 text-cream-200/40 transition active:bg-brick-900/40 active:text-brick-300"
                    aria-label={`Delete ${g.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
