export type GameType = 'monopoly' | 'yahtzee' | 'generic';

export interface Game {
  id: string;
  name: string;
  game_type: GameType;
  created_at: string;
}

export interface Player {
  id: string;
  game_id: string;
  name: string;
  color: string;
  position: number;
}

export interface Score {
  id: string;
  game_id: string;
  player_id: string;
  category: string;
  label: string;
  value: number;
  created_at: string;
}

export const PLAYER_COLORS = [
  { name: 'red', chip: 'bg-brick-500', ring: 'ring-brick-400', text: 'text-brick-200' },
  { name: 'blue', chip: 'bg-sky-600', ring: 'ring-sky-400', text: 'text-sky-200' },
  { name: 'gold', chip: 'bg-gold-400', ring: 'ring-gold-400', text: 'text-gold-300' },
  { name: 'green', chip: 'bg-emerald-500', ring: 'ring-emerald-400', text: 'text-emerald-200' },
  { name: 'purple', chip: 'bg-fuchsia-600', ring: 'ring-fuchsia-400', text: 'text-fuchsia-200' },
  { name: 'teal', chip: 'bg-teal-500', ring: 'ring-teal-400', text: 'text-teal-200' },
] as const;

export const GAME_TYPE_META: Record<
  GameType,
  { title: string; description: string; icon: string; accent: string }
> = {
  monopoly: {
    title: 'Monopoly',
    description: 'Cash & asset tracking with money fines and payouts',
    icon: 'building',
    accent: 'from-brick-600 to-brick-800',
  },
  yahtzee: {
    title: 'Yahtzee',
    description: 'Full 13-category scoresheet with bonus & Joker rules',
    icon: 'dice',
    accent: 'from-gold-500 to-gold-600',
  },
  generic: {
    title: 'Custom Game',
    description: 'Any game — track points, rounds, or keep running totals',
    icon: 'sparkles',
    accent: 'from-felt-500 to-felt-700',
  },
};
