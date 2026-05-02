import { useState } from 'react';
import { useMatch } from '../../hooks/useMatch';
import { Button } from '../shared/Button';

interface Props {
  onClose: () => void;
}

export function JoinRoom({ onClose }: Props) {
  const [matchId, setMatchId] = useState('');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { joinPrivateMatch } = useMatch();

  const handleJoin = async () => {
    const id = matchId.trim();
    if (!id) return;
    setJoining(true);
    setError(null);
    try {
      await joinPrivateMatch(id);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to join room');
      setJoining(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Join Private Room</h2>
      <p className="text-gray-400 text-sm">Paste the room code your friend shared.</p>

      <input
        type="text"
        value={matchId}
        onChange={e => setMatchId(e.target.value)}
        placeholder="Paste room code here..."
        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm font-mono focus:outline-none focus:border-blue-500"
        onKeyDown={e => e.key === 'Enter' && handleJoin()}
      />

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-300 text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleJoin}
        loading={joining}
        disabled={!matchId.trim()}
        className="w-full"
      >
        Join Room
      </Button>
    </div>
  );
}
