import {
  MatchState, OpCode, initialMatchState, GameStatePayload, MoveMadePayload,
  GameOverPayload, TimerTickPayload, MakeMovePayload, TICK_RATE, MOVE_TIMEOUT_SEC,
} from './match_state';
import { isValidMove, applyMove, checkWinner, checkDraw } from './move_validator';
import { updateStatsAfterGame } from '../storage/player_stats';

const LEADERBOARD_WINS = 'global_wins';
const LEADERBOARD_STREAK = 'win_streak';

function buildGameStatePayload(state: MatchState, tick: number): GameStatePayload {
  const elapsed = tick - state.turnStartTick;
  const remaining = Math.max(0, state.turnTimeoutTicks - elapsed);
  return {
    board: state.board,
    activePlayer: state.activePlayer,
    playerSymbols: state.playerSymbols,
    phase: state.phase,
    timerEnabled: state.timerEnabled,
    secondsRemaining: Math.ceil(remaining / TICK_RATE),
    playerOrder: state.playerOrder,
  };
}

function endGame(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  state: MatchState
): void {
  for (const userId of state.playerOrder) {
    let outcome: 'win' | 'loss' | 'draw';
    if (state.isDraw) {
      outcome = 'draw';
    } else {
      outcome = state.winner === userId ? 'win' : 'loss';
    }

    try {
      updateStatsAfterGame(nk, logger, userId, outcome);
    } catch (e) {
      logger.warn('Stats update failed for ' + userId + ': ' + e);
    }

    if (!state.isDraw && state.winner === userId) {
      try {
        nk.leaderboardRecordWrite(LEADERBOARD_WINS, userId, '', 1, 0, {});
      } catch (e) {
        logger.warn('Leaderboard win update failed: ' + e);
      }
    }
  }

  const payload: GameOverPayload = {
    winner: state.winner,
    isDraw: state.isDraw,
    winningLine: state.winningLine,
  };
  dispatcher.broadcastMessage(OpCode.GAME_OVER, JSON.stringify(payload), null, null, true);
}

function handleMove(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  sender: nkruntime.Presence,
  payload: MakeMovePayload
): void {
  if (state.phase !== 'playing') return;
  if (sender.userId !== state.activePlayer) {
    logger.warn('Move from non-active player: ' + sender.userId);
    return;
  }

  const pos = payload.position;
  if (!isValidMove(state.board, pos)) {
    logger.warn('Invalid move position: ' + pos);
    return;
  }

  const symbol = state.playerSymbols[sender.userId];
  state.board = applyMove(state.board, pos, symbol);

  const winResult = checkWinner(state.board);
  if (winResult) {
    state.winner = sender.userId;
    state.winningLine = winResult.line;
    state.phase = 'game_over';
  } else if (checkDraw(state.board)) {
    state.isDraw = true;
    state.phase = 'game_over';
  } else {
    // Switch turn
    state.activePlayer = state.playerOrder.find(id => id !== sender.userId) || '';
    state.turnStartTick = tick;
  }

  const movePayload: MoveMadePayload = {
    board: state.board,
    position: pos,
    playerId: sender.userId,
    symbol,
    nextActivePlayer: state.activePlayer,
    secondsRemaining: MOVE_TIMEOUT_SEC,
  };
  dispatcher.broadcastMessage(OpCode.MOVE_MADE, JSON.stringify(movePayload), null, null, true);

  if (state.phase === 'game_over') {
    endGame(ctx, logger, nk, dispatcher, state);
  }
}

export const matchInit: nkruntime.MatchInitFunction<MatchState> = (
  ctx, logger, nk, params
) => {
  const state = initialMatchState();
  if (params && params['timerEnabled'] === 'false') {
    state.timerEnabled = false;
  }
  logger.info('Match created: ' + ctx.matchId);
  return {
    state,
    tickRate: TICK_RATE,
    label: JSON.stringify({ open: true }),
  };
};

export const matchJoinAttempt: nkruntime.MatchJoinAttemptFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, presence, metadata
) => {
  const playerCount = Object.keys(state.presences).length;
  const isRejoining = Boolean(state.presences[presence.userId]);

  if (playerCount >= 2 && !isRejoining) {
    return { state, accept: false, rejectMessage: 'Match is full' };
  }
  return { state, accept: true };
};

export const matchJoin: nkruntime.MatchJoinFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, presences
) => {
  for (const p of presences) {
    state.presences[p.userId] = p;
    if (state.playerOrder.length < 2 && !state.playerSymbols[p.userId]) {
      const symbol = state.playerOrder.length === 0 ? 1 : 2;
      state.playerSymbols[p.userId] = symbol as 1 | 2;
      state.playerOrder.push(p.userId);
    }
  }

  const activeCount = Object.keys(state.presences).length;

  if (activeCount === 2 && state.phase === 'waiting') {
    state.phase = 'playing';
    state.activePlayer = state.playerOrder[0];
    state.turnStartTick = tick;
    dispatcher.broadcastMessage(
      OpCode.GAME_STATE,
      JSON.stringify(buildGameStatePayload(state, tick)),
      null, null, true
    );
    dispatcher.matchLabelUpdate(JSON.stringify({ open: false }));
  } else {
    // Send rejoining/first player their current state
    dispatcher.broadcastMessage(
      OpCode.GAME_STATE,
      JSON.stringify(buildGameStatePayload(state, tick)),
      presences, null, true
    );
    if (activeCount === 2 && state.phase === 'playing') {
      // Notify all of reconnection
      dispatcher.broadcastMessage(
        OpCode.PLAYER_JOINED,
        JSON.stringify({ userId: presences[0].userId }),
        null, null, true
      );
    }
  }

  return { state };
};

export const matchLeave: nkruntime.MatchLeaveFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, presences
) => {
  for (const p of presences) {
    delete state.presences[p.userId];
    dispatcher.broadcastMessage(
      OpCode.PLAYER_LEFT,
      JSON.stringify({ userId: p.userId }),
      null, null, true
    );
  }

  if (state.phase === 'playing') {
    const remaining = Object.keys(state.presences);
    if (remaining.length === 1) {
      state.winner = remaining[0];
      state.phase = 'game_over';
      endGame(ctx, logger, nk, dispatcher, state);
    }
  }

  return { state };
};

export const matchLoop: nkruntime.MatchLoopFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, messages
) => {
  if (state.phase === 'game_over') {
    return { state };
  }

  // Process incoming moves
  for (const msg of messages) {
    if (msg.opCode === OpCode.MAKE_MOVE) {
      try {
        const payload: MakeMovePayload = JSON.parse(nk.binaryToString(msg.data));
        handleMove(ctx, logger, nk, dispatcher, tick, state, msg.sender, payload);
      } catch (e) {
        logger.warn('Failed to process move: ' + e);
      }
    } else if (msg.opCode === OpCode.REMATCH_REQUEST && state.phase === 'game_over') {
      state.rematchVotes.add(msg.sender.userId);
      if (state.rematchVotes.size === 2) {
        // Reset for rematch
        const newState = initialMatchState();
        newState.presences = state.presences;
        newState.timerEnabled = state.timerEnabled;
        // Swap who goes first
        newState.playerOrder = [state.playerOrder[1], state.playerOrder[0]];
        newState.playerSymbols[newState.playerOrder[0]] = 1;
        newState.playerSymbols[newState.playerOrder[1]] = 2;
        newState.phase = 'playing';
        newState.activePlayer = newState.playerOrder[0];
        newState.turnStartTick = tick;
        dispatcher.broadcastMessage(
          OpCode.GAME_STATE,
          JSON.stringify(buildGameStatePayload(newState, tick)),
          null, null, true
        );
        return { state: newState };
      }
    }
  }

  // Timer logic
  if (state.phase === 'playing' && state.timerEnabled) {
    const elapsed = tick - state.turnStartTick;
    const remaining = state.turnTimeoutTicks - elapsed;

    // Broadcast every second
    if (elapsed % TICK_RATE === 0) {
      const secondsRemaining = Math.max(0, Math.ceil(remaining / TICK_RATE));
      const timerPayload: TimerTickPayload = {
        secondsRemaining,
        activePlayer: state.activePlayer,
      };
      dispatcher.broadcastMessage(OpCode.TIMER_TICK, JSON.stringify(timerPayload), null, null, false);
    }

    // Timeout forfeit
    if (remaining <= 0) {
      state.winner = state.playerOrder.find(id => id !== state.activePlayer) || null;
      state.phase = 'game_over';
      dispatcher.broadcastMessage(
        OpCode.TIMEOUT_FORFEIT,
        JSON.stringify({ forfeitedPlayer: state.activePlayer }),
        null, null, true
      );
      endGame(ctx, logger, nk, dispatcher, state);
    }
  }

  return { state };
};

export const matchSignal: nkruntime.MatchSignalFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, data
) => {
  return { state, data: '' };
};

export const matchTerminate: nkruntime.MatchTerminateFunction<MatchState> = (
  ctx, logger, nk, dispatcher, tick, state, graceSeconds
) => {
  dispatcher.broadcastMessage(
    OpCode.PLAYER_LEFT,
    JSON.stringify({ userId: '', message: 'Server shutting down' }),
    null, null, true
  );
  return { state };
};
