import { CellValue } from './match_state';

export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function isValidMove(board: CellValue[], pos: number): boolean {
  return pos >= 0 && pos <= 8 && board[pos] === 0;
}

export function applyMove(board: CellValue[], pos: number, symbol: CellValue): CellValue[] {
  const next = [...board] as CellValue[];
  next[pos] = symbol;
  return next;
}

export function checkWinner(board: CellValue[]): { winner: CellValue; line: number[] } | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] !== 0 && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a] as CellValue, line };
    }
  }
  return null;
}

export function checkDraw(board: CellValue[]): boolean {
  return board.every(cell => cell !== 0);
}
