import { Button } from '../shared/Button';

interface Props {
  winner: string | null;
  isDraw: boolean;
  myUserId: string | null;
  onRematch: () => void;
  onLeave: () => void;
}

export function GameResult({ winner, isDraw, myUserId, onRematch, onLeave }: Props) {
  const isWinner = winner === myUserId;
  const isLoser = winner !== null && winner !== myUserId;

  const emoji = isDraw ? '🤝' : isWinner ? '🏆' : '😔';
  const title = isDraw ? "It's a Draw!" : isWinner ? 'You Win!' : 'You Lose';
  const titleColor = isDraw
    ? 'text-yellow-300'
    : isWinner
    ? 'text-green-300'
    : 'text-rose-300';

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl z-10">
      <div className="text-center p-8 space-y-6">
        <div className="text-6xl">{emoji}</div>
        <h2 className={`text-4xl font-black ${titleColor}`}>{title}</h2>
        {isDraw && <p className="text-gray-400">Well played by both sides!</p>}
        {isWinner && <p className="text-gray-400">Excellent strategy!</p>}
        {isLoser && <p className="text-gray-400">Better luck next time!</p>}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onRematch} size="lg">
            Play Again
          </Button>
          <Button onClick={onLeave} variant="ghost" size="lg">
            Back to Lobby
          </Button>
        </div>
      </div>
    </div>
  );
}
