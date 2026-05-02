const COLLECTION = 'player_stats';

export interface PlayerStats {
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestWinStreak: number;
  totalGames: number;
}

export function defaultStats(): PlayerStats {
  return { wins: 0, losses: 0, draws: 0, winStreak: 0, bestWinStreak: 0, totalGames: 0 };
}

export function readStats(nk: nkruntime.Nakama, userId: string): { stats: PlayerStats; version: string } {
  try {
    const objects = nk.storageRead([{ collection: COLLECTION, key: userId, userId }]);
    if (objects.length > 0) {
      return { stats: JSON.parse(objects[0].value) as PlayerStats, version: objects[0].version };
    }
  } catch (_) { /* no record yet */ }
  return { stats: defaultStats(), version: '' };
}

export function writeStats(nk: nkruntime.Nakama, userId: string, stats: PlayerStats, version: string): void {
  nk.storageWrite([{
    collection: COLLECTION,
    key: userId,
    userId,
    value: JSON.stringify(stats),
    permissionRead: 1,
    permissionWrite: 0,
    version: version || undefined,
  }]);
}

export function updateStatsAfterGame(
  nk: nkruntime.Nakama,
  logger: nkruntime.Logger,
  userId: string,
  outcome: 'win' | 'loss' | 'draw'
): PlayerStats {
  const { stats, version } = readStats(nk, userId);
  stats.totalGames += 1;

  if (outcome === 'win') {
    stats.wins += 1;
    stats.winStreak += 1;
    if (stats.winStreak > stats.bestWinStreak) {
      stats.bestWinStreak = stats.winStreak;
    }
  } else if (outcome === 'loss') {
    stats.losses += 1;
    stats.winStreak = 0;
  } else {
    stats.draws += 1;
    stats.winStreak = 0;
  }

  try {
    writeStats(nk, userId, stats, version);
  } catch (e) {
    logger.warn('Failed to write player stats: ' + e);
  }

  return stats;
}
