import { useState } from 'react';
import { YAHTZEE_CATEGORIES, YAHTZEE_BONUS_THRESHOLD } from '@/lib/gameTypes';
import Modal from './Modal';
import type { Player, Score } from '@/lib/types';

interface Props {
  players: Player[];
  scores: Score[];
  onScore: (playerId: string, category: string, name: string, value: number) => void;
}

export default function YahtzeeSheet({ players, scores, onScore }: Props) {
  const [diceInput, setDiceInput] = useState<{ playerId: string; catKey: string } | null>(null);
  const [diceText, setDiceText] = useState('');

  const commitDice = () => {
    if (!diceInput) return;
    const cat = YAHTZEE_CATEGORIES.find((c) => c.key === diceInput.catKey);
    if (!cat) return;
    const dice = diceText
      .split(/[^1-6]/)
      .filter(Boolean)
      .map(Number)
      .slice(0, 5);
    if (dice.length !== 5) {
      window.alert('Please enter exactly five dice values from 1 to 6.');
      return;
    }
    const value = cat.score(dice);
    onScore(diceInput.playerId, cat.key, cat.name, value ?? 0);
    setDiceInput(null);
    setDiceText('');
  };

  const entryFor = (playerId: string, category: string) =>
    scores.find((s) => s.player_id === playerId && s.category === category);

  const upperTotal = (playerId: string) =>
    ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes']
      .map((k) => entryFor(playerId, k)?.value ?? 0)
      .reduce((a, b) => a + b, 0);

  const grandTotal = (playerId: string) =>
    scores.filter((s) => s.player_id === playerId).reduce((a, s) => a + s.value, 0);

  const stickyCol = 'sticky left-0 z-10 bg-felt-800';

  const renderSection = (section: 'upper' | 'lower') => (
    <>
      {YAHTZEE_CATEGORIES.filter((c) => c.section === section).map((cat, idx) => (
        <tr key={cat.key} className={idx % 2 === 0 ? 'bg-white/[0.03]' : ''}>
          <th scope="row" className={`${stickyCol} p-2 pl-3 text-left text-[13px] font-bold text-cream-100`}>
            {cat.name}
          </th>
          {players.map((p) => {
            const entry = entryFor(p.id, cat.key);
            if (entry) {
              return (
                <td
                  key={p.id}
                  className="border-l-2 border-felt-900 bg-felt-950/50 p-1 text-center font-display text-lg text-gold-300"
                >
                  {entry.value}
                </td>
              );
            }
            return (
              <td key={p.id} className="border-l-2 border-felt-900 p-1 text-center">
                <button
                  onClick={() => {
                    setDiceInput({ playerId: p.id, catKey: cat.key });
                    setDiceText('');
                  }}
                  className="h-10 w-full rounded-lg px-1 text-[11px] text-cream-200/30 transition active:bg-gold-400/20 active:text-gold-300"
                >
                  {cat.hint}
                </button>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );

  const totalsRow = (label: string, calc: (id: string) => React.ReactNode, emphasis = false) => (
    <tr className={emphasis ? 'border-t-2 border-felt-700 bg-gold-400/10' : 'bg-felt-950/60'}>
      <th
        scope="row"
        className={`${stickyCol} p-2 pl-3 text-left text-[13px] font-bold ${
          emphasis ? 'uppercase tracking-wide text-gold-300' : 'text-cream-200/80'
        }`}
      >
        {label}
      </th>
      {players.map((p) => (
        <td
          key={p.id}
          className={`border-l-2 border-felt-900 p-2 text-center font-display tabular-nums ${
            emphasis ? 'text-2xl text-gold-300' : 'text-base'
          }`}
        >
          {calc(p.id)}
        </td>
      ))}
    </tr>
  );

  return (
    <div className="space-y-4">
      <div className="panel overflow-x-auto p-0">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-felt-700">
              <th className={`${stickyCol} z-20 p-2 pl-3 text-left text-[11px] uppercase tracking-widest text-cream-200/70`}>
                Category
              </th>
              {players.map((p) => (
                <th key={p.id} className="border-l-2 border-felt-900 p-2 text-center">
                  <span className="block max-w-[72px] truncate font-display text-sm">
                    {p.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {renderSection('upper')}
            {totalsRow(
              'Upper',
              (id) => (
                <>
                  {upperTotal(id)}
                  <span
                    className={`ml-1 text-[10px] font-body font-bold ${
                      upperTotal(id) >= YAHTZEE_BONUS_THRESHOLD
                        ? 'text-emerald-300'
                        : 'text-cream-200/40'
                    }`}
                  >
                    /63
                  </span>
                </>
              ),
            )}
            <tr className="bg-felt-950/40">
              <th scope="row" className={`${stickyCol} p-2 pl-3 text-left text-[13px] font-bold text-cream-200/80`}>
                Bonus
              </th>
              {players.map((p) => (
                <td
                  key={p.id}
                  className="border-l-2 border-felt-900 p-2 text-center text-xs font-bold tabular-nums text-emerald-300"
                >
                  {upperTotal(p.id) >= YAHTZEE_BONUS_THRESHOLD ? '+35' : '—'}
                </td>
              ))}
            </tr>
            {renderSection('lower')}
            {totalsRow('Grand total', (id) => grandTotal(id), true)}
          </tbody>
        </table>
      </div>

      <p className="px-1 text-xs text-cream-200/50">
        Tap any empty cell, enter the five dice rolled, and the official Yahtzee rules are
        applied — including the 35-point upper bonus at 63.
      </p>

      {diceInput && (
        <Modal
          open
          title={YAHTZEE_CATEGORIES.find((c) => c.key === diceInput.catKey)?.name ?? 'Enter dice'}
          onClose={() => setDiceInput(null)}
        >
          <div className="space-y-4">
            <p className="text-sm text-cream-200/70">
              Enter the five dice rolled, e.g.{' '}
              <span className="font-bold text-cream-50">2,3,3,5,5</span>. If the roll
              doesn&apos;t fit the category, it&apos;s recorded as a zero — just like a
              scratch on a paper sheet.
            </p>
            <input
              autoFocus
              inputMode="numeric"
              placeholder="e.g. 2,3,3,5,5"
              value={diceText}
              onChange={(e) => setDiceText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && commitDice()}
              className="input-field text-lg"
            />
            <button onClick={commitDice} className="btn-primary w-full !py-3.5 !text-base">
              Record score
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
