/** The latest calendar date in effect anywhere on Earth (UTC+14), as `YYYY-MM-DD`. */
export const latestToday = (): string =>
  new Date(Date.now() + 14 * 3600e3).toISOString().slice(0, 10);
