import { openingHoursPattern } from '@utils/jsonld/organization';
import { openingHoursRows } from '@utils/opening-hours';
import { describe, expect, it } from 'vitest';

import { en, es } from './locales';

// Intl separates "AM" with a narrow no-break space.
const plain = (rows: ReturnType<typeof openingHoursRows>) =>
  rows.map(({ days, hours }) => [days, ...hours].join(' | ').replaceAll(/\s/g, ' '));

describe('openingHoursRows', () => {
  it('groups neighbouring days with the same hours and shows closed days', () => {
    expect(plain(openingHoursRows(['Mo-We 09:00-17:00', 'Sa 10:00-14:30'], en))).toEqual([
      'Monday – Wednesday | 9:00 AM – 5:00 PM',
      'Thursday – Friday',
      'Saturday | 10:00 AM – 2:30 PM',
      'Sunday',
    ]);
  });

  it('keeps both halves of a day with a break, in the language of the page', () => {
    const rows = openingHoursRows(['Mo-Su 09:00-13:00', 'Mo-Su 16:00-20:00'], es);
    expect(plain(rows)).toEqual([
      'lunes – domingo | 9:00 a.m. – 1:00 p.m. | 4:00 p.m. – 8:00 p.m.',
    ]);
  });

  it('opens on both sides of a range that runs past Sunday', () => {
    expect(plain(openingHoursRows(['Fr-Mo 10:00-16:00'], en))).toEqual([
      'Monday | 10:00 AM – 4:00 PM',
      'Tuesday – Thursday',
      'Friday – Sunday | 10:00 AM – 4:00 PM',
    ]);
  });

  it('shows nothing when no hours are published', () => {
    expect(openingHoursRows([], en)).toEqual([]);
  });
});

describe('openingHoursPattern', () => {
  it.each(['Mo-Fr 09:00-17:00', 'Fr-Mo 10:00-16:00', 'Mo-We,Sa 00:00-24:00', 'Sa,Su 18:00-02:00'])(
    'accepts %s',
    (value) => {
      expect(value).toMatch(openingHoursPattern);
    },
  );

  it.each([
    'Mo-Fr 25:99-26:00',
    'Mo-Fr 09:00-24:30',
    'Mo-Fr 24:00-10:00',
    'Mo-We-Fr 09:00-17:00',
    'Mo-Fr 9:00-17:00',
    'Mon-Fri 09:00-17:00',
  ])('rejects %s', (value) => {
    expect(value).not.toMatch(openingHoursPattern);
  });
});
