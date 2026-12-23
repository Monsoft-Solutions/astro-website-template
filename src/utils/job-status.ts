const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** Hawaii (UTC-10): once the day ends there, it has ended in every US state. */
const LAST_US_ZONE_MS = 10 * HOUR_MS;

/**
 * When a job closes. A plain `validThrough` date (UTC midnight) includes that whole day
 * everywhere in the US; a time with an offset (`2026-07-15T17:00:00-05:00`) is exact.
 */
export function jobClosesAt(validThrough: Date): Date {
  const time = validThrough.getTime();
  return new Date(time % DAY_MS === 0 ? time + DAY_MS + LAST_US_ZONE_MS - 1000 : time);
}

export function isJobOpen(validThrough: Date | undefined, now = new Date()): boolean {
  return validThrough === undefined || jobClosesAt(validThrough) > now;
}
