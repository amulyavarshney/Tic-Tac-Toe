export const rpcFindMatch: nkruntime.RpcFunction = (ctx, logger, nk, payload) => {
  const params = payload ? JSON.parse(payload) : {};
  const timerEnabled = params.timerEnabled !== false;

  // Find existing open match
  const matches = nk.matchList(10, true, null, 1, 1, '{"open":true}');

  if (matches.length > 0) {
    const matchId = matches[0].matchId;
    logger.info('Found existing match: ' + matchId);
    return JSON.stringify({ matchId });
  }

  // No open match found — create one
  const matchId = nk.matchCreate('tic_tac_toe', { timerEnabled: String(timerEnabled) });
  logger.info('Created new match for matchmaking: ' + matchId);
  return JSON.stringify({ matchId });
};
