import { CellValue } from '../../nakama/types';

interface Props {
  userId: string;
  symbol: CellValue;
  isMe: boolean;
  isActive: boolean;
  label?: string;
}

const symbolColors: Record<CellValue, string> = {
  0: '',
  1: 'text-blue-400',
  2: 'text-rose-400',
};

const symbolBg: Record<CellValue, string> = {
  0: '',
  1: 'bg-blue-500/20 border-blue-500/30',
  2: 'bg-rose-500/20 border-rose-500/30',
};

export function PlayerInfo({ userId, symbol, isMe, isActive, label }: Props) {
  const displayName = label || (isMe ? 'You' : 'Opponent');
  const shortId = userId.slice(0, 8);

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
      isActive ? 'bg-white/10 border-white/20 shadow-lg' : 'bg-white/5 border-white/5'
    }`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-black border-2 ${symbolBg[symbol]} ${symbolColors[symbol]}`}>
        {symbol === 1 ? 'X' : 'O'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white truncate">{displayName}</span>
          {isMe && <span className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded">You</span>}
          {isActive && <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse ml-auto flex-shrink-0" />}
        </div>
        <div className="text-xs text-gray-500 font-mono">#{shortId}</div>
      </div>
    </div>
  );
}
