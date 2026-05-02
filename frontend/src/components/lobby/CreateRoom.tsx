import { useState } from 'react';
import { useMatch } from '../../hooks/useMatch';
import { Button } from '../shared/Button';

interface Props {
  timerEnabled: boolean;
}

export function CreateRoom({ timerEnabled }: Props) {
  const [matchId, setMatchId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { createPrivateMatch } = useMatch();

  const handleCreate = async () => {
    setCreating(true);
    setError(null);
    try {
      const id = await createPrivateMatch(timerEnabled);
      setMatchId(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async () => {
    if (!matchId) return;
    await navigator.clipboard.writeText(matchId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Create Private Room</h2>

      {!matchId ? (
        <>
          <p className="text-gray-400 text-sm">
            Create a room and share the code with a friend.
            {timerEnabled ? ' Timed mode (30s/turn).' : ' Classic mode.'}
          </p>
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-300 text-sm">
              {error}
            </div>
          )}
          <Button onClick={handleCreate} loading={creating} className="w-full">
            Create Room
          </Button>
        </>
      ) : (
        <>
          <p className="text-gray-400 text-sm">Share this code with your friend:</p>
          <div className="bg-black/40 border border-white/10 rounded-xl p-3 break-all">
            <code className="text-green-400 text-xs">{matchId}</code>
          </div>
          <Button onClick={handleCopy} variant="secondary" className="w-full">
            {copied ? 'Copied!' : 'Copy Room Code'}
          </Button>
          <div className="flex items-center gap-2 justify-center">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
            <p className="text-yellow-400 text-sm">Waiting for opponent...</p>
          </div>
        </>
      )}
    </div>
  );
}
