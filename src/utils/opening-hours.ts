import type { Locale } from '@i18n/index';
import { bcp47 } from '@utils/i18n';
import { buildOpeningHoursSpecification } from '@utils/jsonld';

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export interface OpeningHoursRow {
  days: string;
  /** One range per opening, or none when closed. */
  hours: string[];
}

function formatTime(time: string, locale: Locale): string {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(Date.UTC(2024, 0, 1, hours, minutes)).toLocaleTimeString(bcp47(locale), {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

function dayName(index: number, locale: Locale): string {
  // 1 January 2024 was a Monday.
  const day = new Date(Date.UTC(2024, 0, 1 + index));
  return day.toLocaleDateString(bcp47(locale), { weekday: 'long', timeZone: 'UTC' });
}

/**
 * Compact opening hours (`Mo-Fr 09:00-17:00`) as rows for display, Monday first, with
 * neighbouring days that share their hours in one row. Empty when no hours are given.
 */
export function openingHoursRows(openingHours: string[], locale: Locale): OpeningHoursRow[] {
  const openings = buildOpeningHoursSpecification(openingHours).map((spec) => ({
    days: spec.dayOfWeek as string[],
    label: `${formatTime(spec.opens as string, locale)} – ${formatTime(spec.closes as string, locale)}`,
  }));
  if (openings.length === 0) return [];

  const rows: { from: number; to: number; hours: string[] }[] = [];
  for (const [index, day] of WEEK.entries()) {
    const hours = openings.filter(({ days }) => days.includes(day)).map(({ label }) => label);
    const previous = rows.at(-1);
    if (previous?.hours.join(',') === hours.join(',')) previous.to = index;
    else rows.push({ from: index, to: index, hours });
  }
  return rows.map(({ from, to, hours }) => ({
    days: from === to ? dayName(from, locale) : `${dayName(from, locale)} – ${dayName(to, locale)}`,
    hours,
  }));
}
