export interface UtcDayRange {
  start: Date;
  end: Date;
}

export function getUtcDayRange(date = new Date()): UtcDayRange {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const end = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1),
  );

  return { start, end };
}
