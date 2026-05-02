interface Props {
  phase: string;
  isMyTurn: boolean;
  activePlayer: string | null;
  myUserId: string | null;
  opponentLeft: boolean;
  timedOut: string | null;
}

export function StatusBar({ phase, isMyTurn, opponentLeft, timedOut }: Props) {
  if (opponentLeft && phase !== 'game_over') {
    return (
      <div className="text-center py-2 px-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
        Opponent disconnected...
      </div>
    );
  }

  if (timedOut) {
    return (
      <div className="text-center py-2 px-4 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-300">
        Time's up! Player forfeited.
      </div>
    );
  }

  if (phase === 'waiting') {
    return (
      <div className="text-center py-2 px-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300 animate-pulse">
        Waiting for opponent to join...
      </div>
    );
  }

  if (phase === 'playing') {
    return (
      <div className={`text-center py-2 px-4 rounded-xl font-semibold transition-all
        ${isMyTurn
          ? 'bg-green-500/20 border border-green-500/40 text-green-300'
          : 'bg-gray-500/10 border border-white/10 text-gray-400'
        }`}>
        {isMyTurn ? 'Your turn!' : "Opponent's turn..."}
      </div>
    );
  }

  return null;
}
