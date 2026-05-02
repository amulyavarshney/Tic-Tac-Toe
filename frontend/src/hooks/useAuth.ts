import { useEffect, useState } from 'react';
import { getOrCreateSession } from '../nakama/client';
import { connectSocket } from '../nakama/socket';
import { useGameStore } from '../store/gameStore';

export function useAuth() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const setSession = useGameStore(s => s.setSession);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const session = await getOrCreateSession();
        if (cancelled) return;

        await connectSocket(session);
        if (cancelled) return;

        const userId = session.user_id || '';
        const username = session.username || `Player_${userId.slice(0, 6)}`;
        setSession(session, userId, username);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Connection failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => { cancelled = true; };
  }, [setSession]);

  return { loading, error };
}
