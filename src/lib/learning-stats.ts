export type ProgressRow = {
  position_seconds?: number | string | null;
  duration_seconds?: number | string | null;
  completed?: boolean | null;
};

/**
 * Total seconds actually watched. A row's contribution is capped at the video
 * length so a stray position value can never inflate the number.
 */
export function totalWatchSeconds(rows: ProgressRow[] | null | undefined): number {
  return (rows || []).reduce((sum: number, row) => {
    const position = Number(row?.position_seconds) || 0;
    const duration = Number(row?.duration_seconds) || 0;
    const watched = duration > 0 ? Math.min(Math.max(position, 0), duration) : Math.max(position, 0);
    return sum + watched;
  }, 0);
}

/** Human watch-time: 45s, 12m, 1h 5m, 2h. */
export function formatWatchTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total < 60) return `${total}s`;
  if (total < 3600) return `${Math.floor(total / 60)}m`;
  const hours = Math.floor(total / 3600);
  const minutes = Math.round((total % 3600) / 60);
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
}

export function completedCount(rows: ProgressRow[] | null | undefined): number {
  return (rows || []).filter((row) => !!row?.completed).length;
}
