/// <reference types="nakama-runtime" />

import {
  matchInit,
  matchJoinAttempt,
  matchJoin,
  matchLeave,
  matchLoop,
  matchSignal,
  matchTerminate,
} from './match/match_handler';
import { rpcCreateMatch } from './rpc/create_match';
import { rpcFindMatch } from './rpc/find_match';
import { rpcGetLeaderboard } from './rpc/get_leaderboard';

const InitModule: nkruntime.InitModule = (
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  initializer: nkruntime.Initializer
) => {
  // Create leaderboards (idempotent — safe to call every startup)
  try {
    nk.leaderboardCreate('global_wins', false, 'desc', 'incr', 0, true);
    logger.info('Leaderboard global_wins ready');
  } catch (e) {
    logger.warn('Leaderboard global_wins may already exist: ' + e);
  }

  try {
    nk.leaderboardCreate('win_streak', false, 'desc', 'best', 0, true);
    logger.info('Leaderboard win_streak ready');
  } catch (e) {
    logger.warn('Leaderboard win_streak may already exist: ' + e);
  }

  // Register server-authoritative match handler
  initializer.registerMatch('tic_tac_toe', {
    matchInit,
    matchJoinAttempt,
    matchJoin,
    matchLeave,
    matchLoop,
    matchSignal,
    matchTerminate,
  });

  // Register RPC functions
  initializer.registerRpc('create_match', rpcCreateMatch);
  initializer.registerRpc('find_match', rpcFindMatch);
  initializer.registerRpc('get_leaderboard', rpcGetLeaderboard);

  logger.info('Tic-Tac-Toe module initialized successfully');
};

// Required by Nakama TypeScript runtime
// @ts-ignore
globalThis.InitModule = InitModule;
