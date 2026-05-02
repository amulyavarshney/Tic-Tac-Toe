export const rpcCreateMatch: nkruntime.RpcFunction = (ctx, logger, nk, payload) => {
  const params = payload ? JSON.parse(payload) : {};
  const timerEnabled = params.timerEnabled !== false;

  const matchId = nk.matchCreate('tic_tac_toe', { timerEnabled: String(timerEnabled) });
  logger.info('Created match: ' + matchId);
  return JSON.stringify({ matchId });
};
