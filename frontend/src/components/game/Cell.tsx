import { CellValue } from '../../nakama/types';

interface Props {
  value: CellValue;
  index: number;
  isWinning: boolean;
  disabled: boolean;
  onClick: (index: number) => void;
}

const symbols: Record<CellValue, string> = { 0: '', 1: 'X', 2: 'O' };
const symbolColors: Record<CellValue, string> = {
  0: '',
  1: 'text-blue-400',
  2: 'text-rose-400',
};

export function Cell({ value, index, isWinning, disabled, onClick }: Props) {
  const isEmpty = value === 0;

  return (
    <button
      onClick={() => isEmpty && !disabled && onClick(index)}
      disabled={disabled || !isEmpty}
      aria-label={`Cell ${index}, ${value === 0 ? 'empty' : symbols[value]}`}
      className={`
        aspect-square flex items-center justify-center
        text-5xl sm:text-6xl font-black
        rounded-2xl border-2 transition-all duration-150
        ${isWinning
          ? 'bg-yellow-400/20 border-yellow-400 scale-105'
          : isEmpty && !disabled
            ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-blue-400/50 cursor-pointer active:scale-95'
            : 'bg-white/5 border-white/10 cursor-default'
        }
        ${symbolColors[value]}
      `}
    >
      {symbols[value]}
    </button>
  );
}
