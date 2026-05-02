export type CellValue = 0 | 1 | 2;

export enum OpCode {
  GAME_STATE      = 1,
  MOVE_MADE       = 2,
  GAME_OVER       = 3,
  PLAYER_JOINED   = 4,
  PLAYER_LEFT     = 5,
  TIMER_TICK      = 6,
  TIMEOUT_FORFEIT = 7,
  MAKE_MOVE       = 101,
  REMATCH_REQUEST = 102,
}

export interface GameStatePayload {
  board: CellValue[];
  activePlayer: string;
  playerSymbols: { [userId: string]: CellValue };
  phase: 'waiting' | 'playing' | 'game_over';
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

export interface LeaderboardRecord {
  rank: number;
  userId: string;
  username: string;
  score: number;
  subscore: number;
}
