import { CellValue } from '../../nakama/types';
import { Cell } from './Cell';

interface Props {
  board: CellValue[];
  winningLine: number[] | null;
  onMove: (index: number) => void;
  disabled: boolean;
}

export function Board({ board, winningLine, onMove, disabled }: Props) {
  const winSet = new Set(winningLine || []);

  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-sm mx-auto">
      {board.map((cell, i) => (
        <Cell
          key={i}
          value={cell}
          index={i}
          isWinning={winSet.has(i)}
          disabled={disabled}
          onClick={onMove}
        />
      ))}
    </div>
  );
}
