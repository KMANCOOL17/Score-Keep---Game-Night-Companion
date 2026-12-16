export interface YahtzeeCategory {
  key: string;
  name: string;
  section: 'upper' | 'lower';
  hint: string;
  score: (dice: number[]) => number | null;
}

const sumOf = (dice: number[], face?: number) =>
  dice.filter((d) => (face === undefined ? true : d === face)).reduce((a, b) => a + b, 0);

const counts = (dice: number[]) => {
  const map = new Map<number, number>();
  dice.forEach((d) => map.set(d, (map.get(d) ?? 0) + 1));
  return [...map.values()];
};

const straightLength = (dice: number[]) => {
  const uniq = [...new Set(dice)].sort((a, b) => a - b);
  let best = uniq.length > 0 ? 1 : 0;
  let run = 1;
  for (let i = 1; i < uniq.length; i++) {
    if (uniq[i] === uniq[i - 1] + 1) run++;
    else run = 1;
    best = Math.max(best, run);
  }
  return best;
};

export const YAHTZEE_CATEGORIES: YahtzeeCategory[] = [
  { key: 'ones', name: 'Ones', section: 'upper', hint: 'Sum of 1s', score: (d) => sumOf(d, 1) },
  { key: 'twos', name: 'Twos', section: 'upper', hint: 'Sum of 2s', score: (d) => sumOf(d, 2) },
  { key: 'threes', name: 'Threes', section: 'upper', hint: 'Sum of 3s', score: (d) => sumOf(d, 3) },
  { key: 'fours', name: 'Fours', section: 'upper', hint: 'Sum of 4s', score: (d) => sumOf(d, 4) },
  { key: 'fives', name: 'Fives', section: 'upper', hint: 'Sum of 5s', score: (d) => sumOf(d, 5) },
  { key: 'sixes', name: 'Sixes', section: 'upper', hint: 'Sum of 6s', score: (d) => sumOf(d, 6) },
  {
    key: 'three_kind',
    name: 'Three of a Kind',
    section: 'lower',
    hint: 'Sum of all dice',
    score: (d) => (counts(d).some((c) => c >= 3) ? sumOf(d) : null),
  },
  {
    key: 'four_kind',
    name: 'Four of a Kind',
    section: 'lower',
    hint: 'Sum of all dice',
    score: (d) => (counts(d).some((c) => c >= 4) ? sumOf(d) : null),
  },
  {
    key: 'full_house',
    name: 'Full House',
    section: 'lower',
    hint: '25 points',
    score: (d) => {
      const c = counts(d);
      return c.length === 2 && (c[0] === 2 || c[0] === 3) ? 25 : null;
    },
  },
  {
    key: 'small_straight',
    name: 'Small Straight',
    section: 'lower',
    hint: '30 points',
    score: (d) => (straightLength(d) >= 4 ? 30 : null),
  },
  {
    key: 'large_straight',
    name: 'Large Straight',
    section: 'lower',
    hint: '40 points',
    score: (d) => (straightLength(d) === 5 ? 40 : null),
  },
  {
    key: 'yahtzee',
    name: 'Yahtzee',
    section: 'lower',
    hint: '50 points',
    score: (d) => (counts(d).length === 1 ? 50 : null),
  },
  {
    key: 'chance',
    name: 'Chance',
    section: 'lower',
    hint: 'Sum of all dice',
    score: (d) => sumOf(d),
  },
];

export const YAHTZEE_BONUS_THRESHOLD = 63;
export const YAHTZEE_BONUS_POINTS = 35;

export function computeYahtzeeTotals(entries: { category: string; value: number }[]) {
  const upperKeys = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
  const upper = entries
    .filter((e) => upperKeys.includes(e.category))
    .reduce((a, e) => a + e.value, 0);
  const bonus = upper >= YAHTZEE_BONUS_THRESHOLD ? YAHTZEE_BONUS_POINTS : 0;
  const lower = entries
    .filter((e) => !upperKeys.includes(e.category))
    .reduce((a, e) => a + e.value, 0);
  return { upper, bonus, lower, total: upper + bonus + lower };
}
