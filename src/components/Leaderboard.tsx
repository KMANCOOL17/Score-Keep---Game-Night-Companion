import { Trophy } from 'lucide-react';
import { PlayerDot } from './Bits';
import type { Player, Score } from '@/lib/types';

interface Props {
  players: Player[];
  scores: Score[];
  /** A score row that was just added — its total briefly pops */
  lastScoreId?: string | null;
}

export default function Leaderboard({ players, scores, lastScoreId }: Props) {
  const totals = players.map((p) => ({
    player: p,
    total: scores.filter((s) => s.player_id === p.id).reduce((a, s) => a + s.value, 0),
  }));
  const sorted = [...totals].sort((a, b) => b.total - a.total);
  const top = sorted[0]?.total ?? 0;
  const leaders = sorted.filter((t) => t.total === top && top !== 0);

  return (
    <div className="panel p-4">
      <div className="flex items-center gap-2">
        <Trophy size={18} className="text-gold-400" />
        <h3 className="text-sm uppercase text-cream-200/80 font-bold font-body tracking-widest">
          Standings
        </h3>
      </div>
      <ul className="mt-3 space-y-2">
        {sorted.map(({ player, total }, i) => {
          const isLeader = leaders.some((l) => l.player.id === player.id);
          return (
            <li
              key={player.id}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all
                ${isLeader ? 'bg-gold-400/15 border border-gold-400/40' : 'bg-felt-950/40 border border-transparent'}`}
            >
              <span
                className={`w-6 text-center font-display text-lg ${
                  i === 0 ? 'text-gold-400' : 'text-cream-200/50'
                }`}
              >
                {i + 1}
              </span>
              <PlayerDot colorName={player.color} size="sm" />
              <span className="flex-1 truncate font-bold">{player.name}</span>
              <span
                key={`${player.id}-${total}`}
                className={`font-display text-xl tabular-nums ${
                  isLeader ? 'text-gold-300' : 'text-cream-100'
                } ${lastScoreId && scores.find((s) => s.id === lastScoreId)?.player_id === player.id ? 'animate-score-bump' : ''}`}
              >
                {total.toLocaleString()}
              </span>
            </li>
          );
        })}
      </ul>
      {leaders.length === 1 && (
        <p className="mt-3 rounded-lg bg-gold-400/10 px-3 py-2 text-center text-sm font-bold text-gold-300">
          {leaders[0].player.name} leads the table
        </p>
      )}
    </div>
  );
}
