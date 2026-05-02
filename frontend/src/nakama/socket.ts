import { Session, Socket } from '@heroiclabs/nakama-js';
import { nakamaClient } from './client';
import { OpCode, GameStatePayload, MoveMadePayload, GameOverPayload, TimerTickPayload } from './types';
import { useGameStore } from '../store/gameStore';

const useSSL = import.meta.env.VITE_NAKAMA_USE_SSL === 'true';

let _socket: Socket | null = null;

export function getSocket(): Socket | null {
  return _socket;
}

export async function connectSocket(session: Session): Promise<Socket> {
  if (_socket) {
    try { _socket.disconnect(false); } catch (_) {}
  }

  const socket = nakamaClient.createSocket(useSSL, false);

  socket.onmatchdata = (matchData) => {
    const opCode = matchData.op_code;
    let data: unknown = {};
    try {
      const raw = matchData.data;
      const text = new TextDecoder().decode(raw);
      data = JSON.parse(text);
    } catch (_) {}

    const store = useGameStore.getState();
    switch (opCode) {
      case OpCode.GAME_STATE:
        store.applyGameState(data as GameStatePayload);
        break;
      case OpCode.MOVE_MADE:
        store.applyMove(data as MoveMadePayload);
        break;
      case OpCode.GAME_OVER:
        store.applyGameOver(data as GameOverPayload);
        break;
      case OpCode.TIMER_TICK:
        store.applyTimerTick(data as TimerTickPayload);
        break;
      case OpCode.PLAYER_LEFT:
        store.setOpponentLeft(true);
        break;
      case OpCode.PLAYER_JOINED:
        store.setOpponentLeft(false);
        break;
      case OpCode.TIMEOUT_FORFEIT:
        store.setTimedOut(data as { forfeitedPlayer: string });
        break;
    }
  };

  socket.ondisconnect = () => {
    useGameStore.getState().setConnected(false);
  };

  socket.onheartbeattimeout = () => {
    useGameStore.getState().setConnected(false);
  };

  await socket.connect(session, true);
  _socket = socket;
  useGameStore.getState().setConnected(true);
  return socket;
}

export function disconnectSocket(): void {
  if (_socket) {
    try { _socket.disconnect(false); } catch (_) {}
    _socket = null;
  }
}

export async function sendMove(matchId: string, position: number): Promise<void> {
  if (!_socket) throw new Error('Socket not connected');
  const data = JSON.stringify({ position });
  await _socket.sendMatchState(matchId, OpCode.MAKE_MOVE, data);
}

export async function sendRematch(matchId: string): Promise<void> {
  if (!_socket) throw new Error('Socket not connected');
  await _socket.sendMatchState(matchId, OpCode.REMATCH_REQUEST, '{}');
}

export async function joinMatch(matchId: string) {
  if (!_socket) throw new Error('Socket not connected');
  return _socket.joinMatch(matchId);
}

export async function leaveMatch(matchId: string): Promise<void> {
  if (!_socket) throw new Error('Socket not connected');
  await _socket.leaveMatch(matchId);
}
