import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PLAYER_COLORS, type Game, type GameType, type Player, type Score } from '@/lib/types';
import Lobby from '@/components/Lobby';
import GameScreen from '@/components/GameScreen';

interface LobbyGame extends Game {
  players: Player[];
}

export default function App() {
  const [games, setGames] = useState<LobbyGame[]>([]);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGames = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('games')
      .select('*, players(*)')
      .order('created_at', { ascending: false });
    if (err) {
      setError('Could not load your games. Please try again.');
      return;
    }
    setGames((data ?? []) as LobbyGame[]);
  }, []);

  const loadGame = useCallback(async (gameId: string) => {
    const [playersRes, scoresRes] = await Promise.all([
      supabase.from('players').select('*').eq('game_id', gameId).order('position'),
      supabase.from('scores').select('*').eq('game_id', gameId).order('created_at'),
    ]);
    if (playersRes.error || scoresRes.error) {
      setError('Could not load the game. Please try again.');
      return;
    }
    setPlayers(playersRes.data ?? []);
    setScores(scoresRes.data ?? []);
    setActiveGameId(gameId);
  }, []);

  useEffect(() => {
    loadGames().finally(() => setLoading(false));
  }, [loadGames]);

  const createGame = async (name: string, type: GameType, playerNames: string[]) => {
    setError(null);
    const { data: game, error: gErr } = await supabase
      .from('games')
      .insert({ name, game_type: type })
      .select()
      .single();
    if (gErr || !game) {
      setError('Could not create the game. Please try again.');
      return;
    }
    const rows = playerNames.map((n, i) => ({
      game_id: game.id,
      name: n,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length].name,
      position: i,
    }));
    const { error: pErr } = await supabase.from('players').insert(rows);
    if (pErr) {
      setError('Could not add the players. Please try again.');
      return;
    }
    await loadGames();
    await loadGame(game.id);
  };

  const deleteGame = async (id: string) => {
    if (!window.confirm('Delete this game and all its scores? This cannot be undone.')) return;
    const { error: err } = await supabase.from('games').delete().eq('id', id);
    if (err) {
      setError('Could not delete the game. Please try again.');
      return;
    }
    if (activeGameId === id) setActiveGameId(null);
    await loadGames();
  };

  const addPlayer = async (name: string) => {
    if (!activeGameId) return;
    const { data, error: err } = await supabase
      .from('players')
      .insert({
        game_id: activeGameId,
        name,
        color: PLAYER_COLORS[players.length % PLAYER_COLORS.length].name,
        position: players.length,
      })
      .select()
      .single();
    if (err || !data) {
      setError('Could not add the player. Please try again.');
      return;
    }
    setPlayers((p) => [...p, data]);
    await loadGames();
  };

  const removePlayer = async (id: string) => {
    const { error: err } = await supabase.from('players').delete().eq('id', id);
    if (err) {
      setError('Could not remove the player. Please try again.');
      return;
    }
    setPlayers((p) => p.filter((pl) => pl.id !== id));
    setScores((s) => s.filter((sc) => sc.player_id !== id));
    await loadGames();
  };

  const addScore = async (
    playerId: string,
    value: number,
    label: string,
    category: string,
  ) => {
    if (!activeGameId) return;
    const { data, error: err } = await supabase
      .from('scores')
      .insert({ game_id: activeGameId, player_id: playerId, value, label, category })
      .select()
      .single();
    if (err || !data) {
      setError('Could not save the score. Please try again.');
      return;
    }
    setScores((s) => [...s, data]);
  };

  const yahtzeeScore = async (
    playerId: string,
    category: string,
    name: string,
    value: number,
  ) => {
    if (!activeGameId) return;
    const existing = scores.find((s) => s.player_id === playerId && s.category === category);
    if (existing) {
      const { data, error: err } = await supabase
        .from('scores')
        .update({ value })
        .eq('id', existing.id)
        .select()
        .single();
      if (err || !data) {
        setError('Could not update the score. Please try again.');
        return;
      }
      setScores((s) => s.map((sc) => (sc.id === data.id ? data : sc)));
      return;
    }
    const { data, error: err } = await supabase
      .from('scores')
      .insert({ game_id: activeGameId, player_id: playerId, value, label: name, category })
      .select()
      .single();
    if (err || !data) {
      setError('Could not save the score. Please try again.');
      return;
    }
    setScores((s) => [...s, data]);
  };

  const deleteScore = async (id: string) => {
    const { error: err } = await supabase.from('scores').delete().eq('id', id);
    if (err) {
      setError('Could not delete the entry. Please try again.');
      return;
    }
    setScores((s) => s.filter((sc) => sc.id !== id));
  };

  const activeGame = games.find((g) => g.id === activeGameId) ?? null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-shimmer font-display text-2xl text-gold-300">
          Rolling the dice…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      {error && (
        <div className="mx-auto mt-4 max-w-2xl px-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-brick-500 bg-brick-900/60 px-4 py-3 text-sm font-bold text-brick-100">
            {error}
            <button onClick={() => setError(null)} className="underline">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {activeGame ? (
        <GameScreen
          game={activeGame}
          players={players}
          scores={scores}
          onBack={() => {
            setActiveGameId(null);
            setPlayers([]);
            setScores([]);
          }}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onAddScore={addScore}
          onDeleteScore={deleteScore}
          onYahtzeeScore={yahtzeeScore}
        />
      ) : (
        <Lobby
          games={games}
          onCreate={createGame}
          onOpen={loadGame}
          onDelete={deleteGame}
        />
      )}
    </div>
  );
}
