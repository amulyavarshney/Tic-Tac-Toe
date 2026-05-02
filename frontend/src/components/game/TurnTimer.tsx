interface Props {
  seconds: number;
  maxSeconds?: number;
  active: boolean;
}

export function TurnTimer({ seconds, maxSeconds = 30, active }: Props) {
  const pct = Math.max(0, (seconds / maxSeconds) * 100);
  const color =
    pct > 50 ? 'bg-green-400' : pct > 25 ? 'bg-yellow-400' : 'bg-red-400';

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>{active ? 'Time remaining' : 'Waiting...'}</span>
        {active && <span className={`font-bold ${seconds <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>{seconds}s</span>}
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${active ? pct : 0}%` }}
        />
      </div>
    </div>
  );
}
