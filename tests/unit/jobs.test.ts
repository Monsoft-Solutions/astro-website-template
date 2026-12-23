import { defaultLocale, useTranslations } from '@i18n/index';
import { formatPrice } from '@utils/i18n';
import { isJobOpen, jobClosesAt } from '@utils/job-status';
import { getOpenJobs, jobDescriptionHtml, jobFacts, jobFactSteps } from '@utils/jobs';
import { describe, expect, it, vi } from 'vitest';

import { en, es } from './locales';

const jobs = vi.hoisted(() => {
  const job = (id: string, data: object) => ({
    id,
    data: { draft: false, datePosted: new Date('2020-01-01'), ...data },
  });
  return [
    job('older', {}),
    job('newer', { datePosted: new Date('2021-01-01'), validThrough: new Date('9999-01-01') }),
    job('closed', { validThrough: new Date('2020-02-01') }),
    job('draft', { draft: true }),
    job('spanish', { locale: 'es' }),
  ];
});

vi.mock('astro:content', () => ({ getCollection: () => Promise.resolve(jobs) }));

describe('job closing date', () => {
  const lastDay = new Date('2026-07-15');

  it('keeps a job open through the whole last day in every US time zone', () => {
    expect(isJobOpen(lastDay, new Date('2026-07-15T23:00:00-07:00'))).toBe(true);
    expect(isJobOpen(lastDay, new Date('2026-07-15T23:00:00-10:00'))).toBe(true);
    expect(isJobOpen(lastDay, new Date('2026-07-16T00:00:00-10:00'))).toBe(false);
    expect(isJobOpen(undefined)).toBe(true);
  });

  it('respects an explicit time', () => {
    const noon = new Date('2026-07-15T12:00:00-05:00');
    expect(jobClosesAt(noon)).toEqual(noon);
  });
});

describe('getOpenJobs', () => {
  it('returns published open jobs of one language, newest first', async () => {
    const open = await getOpenJobs(en);
    expect(open.map((job) => job.id)).toEqual(['newer', 'older']);
  });
});

const plain = (text: string | undefined) => text?.replaceAll(/\s/g, ' ');

const job = {
  location: 'Madrid',
  remote: false,
  employmentType: 'FULL_TIME',
  salary: { min: 110_000, max: 150_000, currency: 'USD', unit: 'YEAR' },
} as const;

describe('jobFacts', () => {
  it('names the place, the contract and the pay', () => {
    expect(jobFacts(job, en).map((fact) => plain(fact))).toEqual([
      'Madrid',
      'Full-time',
      '$110,000 – $150,000 / year',
    ]);
    const { salary, ...unpaid } = job;
    expect(jobFacts({ ...unpaid, remote: true }, en)).toEqual(['Madrid · Remote', 'Full-time']);
    expect(plain(jobFacts({ ...job, salary: { ...salary, max: undefined } }, en)[2])).toBe(
      useTranslations(defaultLocale).pages.careers.salaryFrom('$110,000 / year'),
    );
  });

  it('keeps the cents of hourly pay', () => {
    const hourly = { min: 18.5, max: 22.75, currency: 'USD', unit: 'HOUR' as const };
    expect(plain(jobFacts({ ...job, salary: hourly }, en)[2])).toBe('$18.50 – $22.75 / hour');
  });

  it('writes amounts the way the language of the page does', () => {
    const inEuros = { ...job, salary: { ...job.salary, currency: 'EUR' } };
    expect(jobFacts(inEuros, en)[2]).toMatch(/^€110,000/);
    expect(plain(jobFacts(inEuros, es)[2])).toMatch(/^EUR 110,000/);
  });
});

describe('jobFactSteps', () => {
  it('names each fact, and leaves out what the job does not say', () => {
    const { team, place, contract, pay } = useTranslations(defaultLocale).pages.careers.facts;
    const { salary: _, ...unpaid } = job;
    expect(jobFactSteps(unpaid, en).map(({ name }) => name)).toEqual([place, contract]);
    const steps = jobFactSteps({ ...job, department: 'Workshop' }, en);
    expect(steps.map(({ name }) => name)).toEqual([team, place, contract, pay]);
    expect(steps.map(({ text }) => plain(text))).toEqual([
      'Workshop',
      'Madrid',
      'Full-time',
      '$110,000 – $150,000 / year',
    ]);
  });
});

describe('jobDescriptionHtml', () => {
  it('keeps wrapped list items and tables readable', () => {
    const body = [
      '## The days',
      '- A stand of your own,\n  good light\n- *Lunch* at one',
      '| Day | Hours |\n| --- | --- |\n| Mon | 8-6 |',
      'Two lines\nof text.',
    ].join('\n\n');
    const posting = { description: 'Repair bikes.', responsibilities: [], qualifications: [] };
    expect(jobDescriptionHtml(posting, body, { responsibilities: '', qualifications: '' })).toBe(
      '<p>Repair bikes.</p><p>The days</p>' +
        '<ul><li>A stand of your own, good light</li><li>Lunch at one</li></ul>' +
        '<ul><li>Day: Mon, Hours: 8-6</li></ul><p>Two lines of text.</p>',
    );
  });
});

describe('formatPrice', () => {
  it('shows a range of one amount as that amount', () => {
    const price = { amount: 22.5, maxAmount: 22.5, currency: 'USD', unit: 'hour' };
    expect(formatPrice(price, en)).toBe('$22.50 / hour');
  });
});
