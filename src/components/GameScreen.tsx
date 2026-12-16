import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  UserPlus,
  Trash2,
  Crown,
  Dice5,
  Building2,
  Sparkles,
  PencilRuler,
  Trophy,
  Users,
} from 'lucide-react';
import Leaderboard from '@/components/Leaderboard';
import MoneyTracker from '@/components/MoneyTracker';
import PointsTracker from '@/components/PointsTracker';
import YahtzeeSheet from '@/components/YahtzeeSheet';
import { PlayerDot } from '@/components/Bits';
import type { Game, GameType, Player, Score } from '@/lib/types';
import { PLAYER_COLORS } from '@/lib/types';

interface Props {
  game: Game;
  players: Player[];
  scores: Score[];
  onBack: () => void;
  onAddPlayer: (name: string) => Promise<void>;
  onRemovePlayer: (id: string) => Promise<void>;
  onAddScore: (
    playerId: string,
    value: number,
    label: string,
    category: string,
  ) => Promise<void>;
  onDeleteScore: (id: string) => Promise<void>;
  onYahtzeeScore: (
    playerId: string,
    category: string,
    name: string,
    value: number,
  ) => Promise<void>;
}

const TYPE_ICON = {
  monopoly: Building2,
  yahtzee: Dice5,
  generic: Sparkles,
} as const;

type Tab = 'score' | 'standings' | 'players';

export default function GameScreen({
  game,
  players,
  scores,
  onBack,
  onAddPlayer,
  onRemovePlayer,
  onAddScore,
  onDeleteScore,
  onYahtzeeScore,
}: Props) {
  const [tab, setTab] = useState<Tab>('score');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [adding, setAdding] = useState(false);
  const [lastScoreId, setLastScoreId] = useState<string | null>(null);

  const typeMeta = game.game_type as GameType;
  const Icon = TYPE_ICON[typeMeta] ?? Sparkles;

  const totals = useMemo(
    () =>
      players.map((p) => ({
        p,
        total: scores.filter((s) => s.player_id === p.id).reduce((a, s) => a + s.value, 0),
      })),
    [players, scores],
  );

  const winner = useMemo(() => {
    if (players.length === 0) return null;
    const max = Math.max(...totals.map((t) => t.total));
    if (max === 0) return null;
    const leaders = totals.filter((t) => t.total === max);
    return leaders.length === 1 ? leaders[0].p : null;
  }, [totals, players.length]);

  const handleAddPlayer = async () => {
    const name = newPlayerName.trim();
    if (!name) return;
    setAdding(true);
    try {
      await onAddPlayer(name);
      setNewPlayerName('');
    } finally {
      setAdding(false);
    }
  };

  const wrappedAddScore = async (
    playerId: string,
    value: number,
    label: string,
    category: string,
  ) => {
    await onAddScore(playerId, value, label, category);
  };

  const tabs: { key: Tab; label: string; icon: typeof Trophy }[] = [
    { key: 'score', label: 'Score', icon: PencilRuler },
    { key: 'standings', label: 'Standings', icon: Trophy },
    { key: 'players', label: 'Players', icon: Users },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col">
      <header className="safe-top sticky top-0 z-30 border-b border-felt-700/70 bg-felt-900/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            onClick={onBack}
            className="-ml-1 rounded-full p-2 text-gold-300 transition active:bg-white/10"
            aria-label="Back to all games"
          >
            <ChevronLeft size={26} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-lg leading-tight text-cream-50">{game.name}</h1>
            {winner && (
              <p className="flex items-center justify-center gap-1 text-xs font-bold text-gold-300">
                <Crown size={12} /> {winner.name} is winning
              </p>
            )}
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-300">
            <Icon size={19} />
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 pb-28 pt-4">
        {tab === 'score' && (
          <div className="animate-pop-in">
            {game.game_type === 'monopoly' && (
              <MoneyTracker
                players={players}
                scores={scores}
                onAddScore={wrappedAddScore}
                onDeleteScore={onDeleteScore}
              />
            )}
            {game.game_type === 'generic' && (
              <PointsTracker
                players={players}
                scores={scores}
                onAddScore={wrappedAddScore}
                onDeleteScore={onDeleteScore}
              />
            )}
            {game.game_type === 'yahtzee' && (
              <YahtzeeSheet players={players} scores={scores} onScore={onYahtzeeScore} />
            )}
          </div>
        )}

        {tab === 'standings' && (
          <div className="animate-pop-in">
            <Leaderboard players={players} scores={scores} lastScoreId={lastScoreId} />
          </div>
        )}

        {tab === 'players' && (
          <div className="animate-pop-in">
            <div className="panel p-4">
              <h3 className="text-sm uppercase font-bold font-body tracking-widest text-cream-200/80">
                Players at the table
              </h3>
              <ul className="mt-3 space-y-2">
                {players.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 rounded-xl bg-felt-950/40 px-3 py-3"
                  >
                    <PlayerDot colorName={p.color} />
                    <span className="flex-1 truncate font-bold">{p.name}</span>
                    <span className="font-display text-lg text-gold-300 tabular-nums">
                      {totals.find((t) => t.p.id === p.id)?.total ?? 0}
                    </span>
                    <button
                      onClick={() => onRemovePlayer(p.id)}
                      className="rounded-lg p-2 text-cream-200/40 transition active:bg-brick-900/40 active:text-brick-300"
                      aria-label={`Remove ${p.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </li>
                ))}
              </ul>
              {players.length < 6 ? (
                <div className="mt-3 flex gap-2">
                  <input
                    placeholder="Add a player"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                    className="input-field flex-1"
                  />
                  <button
                    onClick={handleAddPlayer}
                    disabled={adding || !newPlayerName.trim()}
                    className="btn-primary !px-4"
                    aria-label="Add player"
                  >
                    <UserPlus size={20} />
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-xs text-cream-200/50">
                  Table is full (6 players max).
                </p>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-felt-700/70 bg-felt-900/95 backdrop-blur-md">
        <div className="grid grid-cols-3 px-2 py-1.5">
          {tabs.map(({ key, label, icon: TabIcon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                  active ? 'text-gold-300' : 'text-cream-200/50'
                }`}
              >
                <TabIcon size={22} strokeWidth={active ? 2.4 : 2} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
