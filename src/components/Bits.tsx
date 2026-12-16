import { Dice5, Building2, Sparkles } from 'lucide-react';
import { PLAYER_COLORS, type GameType } from '@/lib/types';

export function GameTypeIcon({ type, size = 22 }: { type: GameType; size?: number }) {
  if (type === 'monopoly') return <Building2 size={size} />;
  if (type === 'yahtzee') return <Dice5 size={size} />;
  return <Sparkles size={size} />;
}

export function PlayerDot({ colorName, size = 'md' }: { colorName: string; size?: 'sm' | 'md' }) {
  const c = PLAYER_COLORS.find((p) => p.name === colorName) ?? PLAYER_COLORS[0];
  return (
    <span
      className={`inline-block ${c.chip} ${
        size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'
      } rounded-full border-2 border-white/40 shadow-token`}
    />
  );
}
