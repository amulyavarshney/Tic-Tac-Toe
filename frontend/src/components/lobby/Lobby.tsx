import { useState } from 'react';
import { useMatch } from '../../hooks/useMatch';
import { useGameStore } from '../../store/gameStore';
import { Button } from '../shared/Button';
import { Modal } from '../shared/Modal';
import { CreateRoom } from './CreateRoom';
import { JoinRoom } from './JoinRoom';

type Tab = 'main' | 'create' | 'join';

export function Lobby() {
  const [tab, setTab] = useState<Tab>('main');
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = useGameStore(s => s.userId);
  const { findMatch } = useMatch();

  const handleQuickMatch = async () => {
    setSearching(true);
    setError(null);
    try {
      await findMatch(timerEnabled);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Matchmaking failed');
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="text-6xl mb-2">⊗</div>
          <h1 className="text-3xl font-black text-white">Tic-Tac-Toe</h1>
          <p className="text-gray-500 text-sm mt-1">Multiplayer • Real-time</p>
        </div>

        {/* Player ID */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500">Your ID</p>
          <p className="text-sm font-mono text-gray-300">{userId?.slice(0, 16)}...</p>
        </div>

        {/* Game Mode Toggle */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-gray-300">Game Mode</p>
          <div className="flex gap-3">
            <button
              onClick={() => setTimerEnabled(true)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                timerEnabled
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              Timed (30s)
            </button>
            <button
              onClick={() => setTimerEnabled(false)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                !timerEnabled
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              Classic
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-300 text-sm text-center">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={handleQuickMatch}
            loading={searching}
            className="w-full"
            size="lg"
          >
            {searching ? 'Finding match...' : 'Quick Match'}
          </Button>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => setTab('create')}
              variant="secondary"
              className="w-full"
            >
              Create Room
            </Button>
            <Button
              onClick={() => setTab('join')}
              variant="secondary"
              className="w-full"
            >
              Join Room
            </Button>
          </div>
        </div>

        {/* Leaderboard link */}
        <a
          href="/leaderboard"
          className="block text-center text-gray-500 hover:text-gray-300 text-sm transition-colors"
        >
          View Leaderboard →
        </a>
      </div>

      <Modal open={tab === 'create'} onClose={() => setTab('main')}>
        <CreateRoom timerEnabled={timerEnabled} />
      </Modal>
      <Modal open={tab === 'join'} onClose={() => setTab('main')}>
        <JoinRoom onClose={() => setTab('main')} />
      </Modal>
    </div>
  );
}
