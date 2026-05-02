export const BOARD_SIZE = 9;
export const TICK_RATE = 5;
export const MOVE_TIMEOUT_SEC = 30;

export type CellValue = 0 | 1 | 2;

export enum OpCode {
  // Server -> Client
  GAME_STATE      = 1,
  MOVE_MADE       = 2,
  GAME_OVER       = 3,
  PLAYER_JOINED   = 4,
  PLAYER_LEFT     = 5,
  TIMER_TICK      = 6,
  TIMEOUT_FORFEIT = 7,

  // Client -> Server
  MAKE_MOVE       = 101,
  REMATCH_REQUEST = 102,
}

export interface MatchState {
  presences: { [userId: string]: nkruntime.Presence };
  playerSymbols: { [userId: string]: CellValue };
  playerOrder: string[];
  board: CellValue[];
  activePlayer: string;
  turnStartTick: number;
  turnTimeoutTicks: number;
  phase: 'waiting' | 'playing' | 'game_over';
  winner: string | null;
  isDraw: boolean;
  winningLine: number[] | null;
  timerEnabled: boolean;
  rematchVotes: Set<string>;
}

export function initialMatchState(): MatchState {
  return {
    presences: {},
    playerSymbols: {},
    playerOrder: [],
    board: Array(BOARD_SIZE).fill(0),
    activePlayer: '',
    turnStartTick: 0,
    turnTimeoutTicks: MOVE_TIMEOUT_SEC * TICK_RATE,
    phase: 'waiting',
    winner: null,
    isDraw: false,
    winningLine: null,
    timerEnabled: true,
    rematchVotes: new Set(),
  };
}

export interface GameStatePayload {
  board: CellValue[];
  activePlayer: string;
  playerSymbols: { [userId: string]: CellValue };
  phase: string;
  timerEnabled: boolean;
  secondsRemaining: number;
  playerOrder: string[];
}

export interface MoveMadePayload {
  board: CellValue[];
  position: number;
  playerId: string;
  symbol: CellValue;
  nextActivePlayer: string;
  secondsRemaining: number;
}

export interface GameOverPayload {
  winner: string | null;
  isDraw: boolean;
  winningLine: number[] | null;
}

export interface TimerTickPayload {
  secondsRemaining: number;
  activePlayer: string;
}

export interface MakeMovePayload {
  position: number;
}
