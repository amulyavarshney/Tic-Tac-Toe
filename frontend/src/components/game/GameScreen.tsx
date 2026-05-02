import { useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useMatch } from '../../hooks/useMatch';
import { Board } from './Board';
import { PlayerInfo } from './PlayerInfo';
import { StatusBar } from './StatusBar';
import { TurnTimer } from './TurnTimer';
import { GameResult } from './GameResult';
import { Button } from '../shared/Button';
import { CellValue } from '../../nakama/types';

export function GameScreen() {
  const {
    board, playerSymbols, playerOrder, activePlayer, phase,
    winner, isDraw, winningLine, timerEnabled, secondsRemaining,
    userId, opponentLeft, timedOut,
  } = useGameStore();

  const { makeMove, requestRematch, leaveGame } = useMatch();

  const isMyTurn = activePlayer === userId;
  const mySymbol: CellValue = userId ? (playerSymbols[userId] || 0) : 0;
  const opponentId = playerOrder.find(id => id !== userId) || '';
  const opponentSymbol: CellValue = opponentId ? (playerSymbols[opponentId] || 0) : 0;

  const handleMove = useCallback((index: number) => {
    if (isMyTurn && phase === 'playing') {
      makeMove(index);
    }
  }, [isMyTurn, phase, makeMove]);

  const boardDisabled = !isMyTurn || phase !== 'playing';

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button onClick={leaveGame} variant="ghost" size="sm">
            Leave
          </Button>
          <h1 className="text-lg font-bold text-white">Tic-Tac-Toe</h1>
          <div className="w-16" />
        </div>

        {/* Players */}
        {playerOrder.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {playerOrder.map(pid => (
              <PlayerInfo
                key={pid}
                userId={pid}
                symbol={playerSymbols[pid] || 0}
                isMe={pid === userId}
                isActive={activePlayer === pid}
              />
            ))}
          </div>
        )}

        {/* Status */}
        <StatusBar
          phase={phase}
          isMyTurn={isMyTurn}
          activePlayer={activePlayer}
          myUserId={userId}
          opponentLeft={opponentLeft}
          timedOut={timedOut}
        />

        {/* Timer */}
        {timerEnabled && phase === 'playing' && (
          <TurnTimer
            seconds={secondsRemaining}
            maxSeconds={30}
            active={isMyTurn}
          />
        )}

        {/* Board */}
        <div className="relative">
          <Board
            board={board}
            winningLine={winningLine}
            onMove={handleMove}
            disabled={boardDisabled}
          />
          {phase === 'game_over' && (
            <GameResult
              winner={winner}
              isDraw={isDraw}
              myUserId={userId}
              onRematch={requestRematch}
              onLeave={leaveGame}
            />
          )}
        </div>

        {/* Symbol reminder */}
        {mySymbol !== 0 && phase === 'playing' && (
          <p className="text-center text-sm text-gray-500">
            You are playing as{' '}
            <span className={mySymbol === 1 ? 'text-blue-400 font-bold' : 'text-rose-400 font-bold'}>
              {mySymbol === 1 ? 'X' : 'O'}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
