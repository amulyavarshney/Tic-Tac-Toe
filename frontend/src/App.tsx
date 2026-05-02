import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthGate } from './components/auth/AuthGate';
import { Lobby } from './components/lobby/Lobby';
import { GameScreen } from './components/game/GameScreen';
import { Leaderboard } from './components/leaderboard/Leaderboard';
import { useGameStore } from './store/gameStore';

function GameRoute() {
  const phase = useGameStore(s => s.phase);

  if (phase === 'idle') {
    return <Navigate to="/" replace />;
  }

  return <GameScreen />;
}

function LobbyRoute() {
  const phase = useGameStore(s => s.phase);

  if (phase === 'waiting' || phase === 'playing' || phase === 'game_over') {
    return <Navigate to="/game" replace />;
  }

  return <Lobby />;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthGate>
        <Routes>
          <Route path="/" element={<LobbyRoute />} />
          <Route path="/game" element={<GameRoute />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthGate>
    </BrowserRouter>
  );
}
