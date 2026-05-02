export const rpcGetLeaderboard: nkruntime.RpcFunction = (ctx, logger, nk, payload) => {
  const params = payload ? JSON.parse(payload) : {};
  const limit = Math.min(params.limit || 20, 100);
  const leaderboardId = params.leaderboardId || 'global_wins';

  try {
    const records = nk.leaderboardRecordsList(leaderboardId, [], limit, null, 0);
    return JSON.stringify({
      records: (records.records || []).map((r, i) => ({
        rank: i + 1,
        userId: r.ownerId,
        username: r.username,
        score: r.score,
        subscore: r.subscore,
      })),
      ownerRecord: ctx.userId ? (() => {
        try {
          const own = nk.leaderboardRecordsList(leaderboardId, [ctx.userId], 1, null, 0);
          return own.ownerRecords?.[0] || null;
        } catch (_) { return null; }
      })() : null,
    });
  } catch (e) {
    logger.warn('Leaderboard fetch failed: ' + e);
    return JSON.stringify({ records: [], ownerRecord: null });
  }
};
