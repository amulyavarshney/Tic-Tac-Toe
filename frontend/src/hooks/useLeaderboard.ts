import { useState, useEffect, useCallback } from 'react';
import { nakamaClient } from '../nakama/client';
import { useGameStore } from '../store/gameStore';
import { LeaderboardRecord } from '../nakama/types';

interface LeaderboardData {
  records: LeaderboardRecord[];
  ownerRecord: LeaderboardRecord | null;
}

export function useLeaderboard(leaderboardId = 'global_wins') {
  const session = useGameStore(s => s.session);
  const [data, setData] = useState<LeaderboardData>({ records: [], ownerRecord: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError(null);
    try {
      const result = await nakamaClient.rpc(
        session,
        'get_leaderboard',
        { leaderboardId, limit: 20 }
      );
      const parsed = result.payload as LeaderboardData | undefined;
      setData(parsed || { records: [], ownerRecord: null });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  }, [session, leaderboardId]);

  useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

  return { ...data, loading, error, refetch: fetchLeaderboard };
}
