import { create } from 'zustand';
import { Session } from '@heroiclabs/nakama-js';
import { CellValue, GameStatePayload, MoveMadePayload, GameOverPayload, TimerTickPayload } from '../nakama/types';

export type GamePhase = 'idle' | 'searching' | 'waiting' | 'playing' | 'game_over';

interface GameStore {
  // Auth
  session: Session | null;
  userId: string | null;
  username: string | null;
  connected: boolean;

  // Match
  matchId: string | null;
  phase: GamePhase;
  board: CellValue[];
  playerSymbols: { [userId: string]: CellValue };
  playerOrder: string[];
  activePlayer: string | null;
  winner: string | null;
  isDraw: boolean;
  winningLine: number[] | null;
  timerEnabled: boolean;
  secondsRemaining: number;
  opponentLeft: boolean;
  timedOut: string | null;

  // Actions
  setSession: (session: Session, userId: string, username: string) => void;
  setConnected: (v: boolean) => void;
  setMatchId: (id: string | null) => void;
  setPhase: (p: GamePhase) => void;
  setTimerEnabled: (v: boolean) => void;
  applyGameState: (payload: GameStatePayload) => void;
  applyMove: (payload: MoveMadePayload) => void;
  applyGameOver: (payload: GameOverPayload) => void;
  applyTimerTick: (payload: TimerTickPayload) => void;
  setOpponentLeft: (v: boolean) => void;
  setTimedOut: (payload: { forfeitedPlayer: string }) => void;
  reset: () => void;
  leaveGame: () => void;
}

const defaultState = {
  session: null,
  userId: null,
  username: null,
  connected: false,
  matchId: null,
  phase: 'idle' as GamePhase,
  board: Array(9).fill(0) as CellValue[],
  playerSymbols: {},
  playerOrder: [],
  activePlayer: null,
  winner: null,
  isDraw: false,
  winningLine: null,
  timerEnabled: true,
  secondsRemaining: 30,
  opponentLeft: false,
  timedOut: null,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...defaultState,

  setSession: (session, userId, username) => set({ session, userId, username }),
  setConnected: (connected) => set({ connected }),
  setMatchId: (matchId) => set({ matchId }),
  setPhase: (phase) => set({ phase }),
  setTimerEnabled: (timerEnabled) => set({ timerEnabled }),

  applyGameState: (payload) => set({
    board: payload.board,
    activePlayer: payload.activePlayer,
    playerSymbols: payload.playerSymbols,
    playerOrder: payload.playerOrder,
    phase: payload.phase === 'waiting' ? 'waiting'
         : payload.phase === 'playing' ? 'playing'
         : 'game_over',
    timerEnabled: payload.timerEnabled,
    secondsRemaining: payload.secondsRemaining,
    opponentLeft: false,
    timedOut: null,
    winner: null,
    isDraw: false,
    winningLine: null,
  }),

  applyMove: (payload) => set({
    board: payload.board,
    activePlayer: payload.nextActivePlayer,
    secondsRemaining: payload.secondsRemaining,
  }),

  applyGameOver: (payload) => set({
    winner: payload.winner,
    isDraw: payload.isDraw,
    winningLine: payload.winningLine,
    phase: 'game_over',
    activePlayer: null,
  }),

  applyTimerTick: (payload) => set({
    secondsRemaining: payload.secondsRemaining,
    activePlayer: payload.activePlayer,
  }),

  setOpponentLeft: (opponentLeft) => set({ opponentLeft }),

  setTimedOut: (payload) => set({ timedOut: payload.forfeitedPlayer }),

  reset: () => set({
    matchId: null,
    phase: 'idle',
    board: Array(9).fill(0) as CellValue[],
    playerSymbols: {},
    playerOrder: [],
    activePlayer: null,
    winner: null,
    isDraw: false,
    winningLine: null,
    secondsRemaining: 30,
    opponentLeft: false,
    timedOut: null,
  }),

  leaveGame: () => {
    const { matchId } = get();
    if (matchId) {
      // leaveMatch imported lazily to avoid circular dependency
      void import('../nakama/socket').then(({ leaveMatch }) => {
        leaveMatch(matchId).catch(() => {});
      });
    }
    set({
      matchId: null,
      phase: 'idle',
      board: Array(9).fill(0) as CellValue[],
      playerSymbols: {},
      playerOrder: [],
      activePlayer: null,
      winner: null,
      isDraw: false,
      winningLine: null,
      opponentLeft: false,
      timedOut: null,
    });
  },
}));
