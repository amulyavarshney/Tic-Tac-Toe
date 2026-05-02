import { useCallback } from 'react';
import { nakamaClient } from '../nakama/client';
import { joinMatch, sendMove, sendRematch, leaveMatch } from '../nakama/socket';
import { useGameStore } from '../store/gameStore';

export function useMatch() {
  const store = useGameStore();

  const findMatch = useCallback(async (timerEnabled: boolean) => {
    if (!store.session) return;
    store.setPhase('searching');
    try {
      const result = await nakamaClient.rpc(
        store.session,
        'find_match',
        { timerEnabled }
      );
      const payload = result.payload as { matchId?: string } | undefined;
      const matchId = payload?.matchId;
      if (!matchId) throw new Error('No match returned');

      store.setMatchId(matchId);
      store.setTimerEnabled(timerEnabled);
      await joinMatch(matchId);
      store.setPhase('waiting');
    } catch (e) {
      store.setPhase('idle');
      throw e;
    }
  }, [store]);

  const createPrivateMatch = useCallback(async (timerEnabled: boolean): Promise<string> => {
    if (!store.session) throw new Error('Not authenticated');
    const result = await nakamaClient.rpc(
      store.session,
      'create_match',
      { timerEnabled }
    );
    const payload = result.payload as { matchId?: string } | undefined;
    const matchId = payload?.matchId;
    if (!matchId) throw new Error('No match returned');

    store.setMatchId(matchId);
    store.setTimerEnabled(timerEnabled);
    await joinMatch(matchId);
    store.setPhase('waiting');
    return matchId;
  }, [store]);

  const joinPrivateMatch = useCallback(async (matchId: string) => {
    if (!store.session) throw new Error('Not authenticated');
    store.setMatchId(matchId);
    await joinMatch(matchId);
    store.setPhase('waiting');
  }, [store]);

  const makeMove = useCallback(async (position: number) => {
    if (!store.matchId) return;
    await sendMove(store.matchId, position);
  }, [store.matchId]);

  const requestRematch = useCallback(async () => {
    if (!store.matchId) return;
    await sendRematch(store.matchId);
  }, [store.matchId]);

  const leaveGame = useCallback(async () => {
    if (store.matchId) {
      try { await leaveMatch(store.matchId); } catch (_) {}
    }
    store.reset();
  }, [store]);

  return { findMatch, createPrivateMatch, joinPrivateMatch, makeMove, requestRematch, leaveGame };
}
