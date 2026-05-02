import { useLeaderboard } from '../../hooks/useLeaderboard';
import { Button } from '../shared/Button';
import { Spinner } from '../shared/Spinner';

export function Leaderboard() {
  const { records, loading, error, refetch } = useLeaderboard('global_wins');

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-4 pt-8">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center gap-4">
          <a href="/" className="text-gray-400 hover:text-white transition-colors">←</a>
          <h1 className="text-2xl font-black text-white flex-1">Leaderboard</h1>
          <Button onClick={refetch} variant="ghost" size="sm">Refresh</Button>
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-300 text-sm text-center">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-2">
            {records.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No records yet. Play some games!
              </div>
            )}
            {records.map((record, i) => {
              const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null;
              return (
                <div
                  key={record.userId}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    i < 3
                      ? 'bg-yellow-500/5 border-yellow-500/20'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="w-8 text-center">
                    {medal || <span className="text-gray-500 text-sm font-bold">#{record.rank}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">
                      {record.username || `Player ${record.userId.slice(0, 8)}`}
                    </p>
                    <p className="text-xs text-gray-500 font-mono">#{record.userId.slice(0, 8)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">{record.score}</p>
                    <p className="text-xs text-gray-500">wins</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
