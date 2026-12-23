import type { PostalAddressData } from '@data/site-data';
import { type Locale, useTranslations } from '@i18n/index';
import { formatPrice, getCollectionForLocale } from '@utils/i18n';
import { isJobOpen } from '@utils/job-status';
import type { StoryStep } from '@utils/section-types';
import type { CollectionEntry } from 'astro:content';

type JobData = CollectionEntry<'jobs'>['data'];

/** Published jobs still open at build time, newest first. A closed job has no page at all. */
export async function getOpenJobs(locale: Locale): Promise<CollectionEntry<'jobs'>[]> {
  const jobs = await getCollectionForLocale(
    'jobs',
    locale,
    ({ data }) => !data.draft && isJobOpen(data.validThrough),
  );
  return jobs.sort((a, b) => b.data.datePosted.valueOf() - a.data.datePosted.valueOf());
}

/** Place, contract and pay of a job, ready to show next to its title. */
export function jobFacts(
  job: Pick<JobData, 'location' | 'remote' | 'employmentType' | 'salary'>,
  locale: Locale,
): string[] {
  const t = useTranslations(locale).pages.careers;
  const { location, remote, employmentType, salary } = job;
  const facts = [
    remote ? `${location} · ${t.remote}` : location,
    t.employmentTypes[employmentType],
  ];
  if (salary) {
    const { min, max, currency, unit } = salary;
    const pay = formatPrice(
      { amount: min, maxAmount: max, currency, unit: t.salaryUnits[unit] },
      locale,
    );
    facts.push(max === undefined ? t.salaryFrom(pay) : pay);
  }
  return facts;
}

/** The same facts with a name each, and the team first when the job says which. */
export function jobFactSteps(
  job: Pick<JobData, 'department' | 'location' | 'remote' | 'employmentType' | 'salary'>,
  locale: Locale,
): StoryStep[] {
  const { team, place, contract, pay } = useTranslations(locale).pages.careers.facts;
  const [location = '', type = '', salary] = jobFacts(job, locale);
  return [
    ...(job.department ? [{ name: team, text: job.department }] : []),
    { name: place, text: location },
    { name: contract, text: type },
    ...(salary ? [{ name: pay, text: salary }] : []),
  ];
}

/**
 * The address for the JobPosting: the job's own, else the company's. None for a remote job
 * without one of its own, which has no office to name.
 */
export function jobAddress(
  job: Pick<JobData, 'address' | 'remote'>,
  company: PostalAddressData,
): PostalAddressData | undefined {
  return job.address ?? (job.remote ? undefined : company);
}

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const htmlList = (items: string[]) =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

/** Markdown marks that would otherwise show up as text. */
const plain = (line: string) =>
  line
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replaceAll(/[*`]|__/g, '')
    .trim();

const LIST_MARK = /^\s*(?:[-*+]|\d+\.)\s+/;

/** One item per list mark; the lines an item wraps over belong to it. */
const listItems = (block: string): string[] =>
  block
    .replaceAll(/\n(?!\s*(?:[-*+]|\d+\.)\s)\s*/g, ' ')
    .split('\n')
    .map((line) => plain(line.replace(LIST_MARK, '')));

const tableCells = (row: string): string[] =>
  row
    .trim()
    .replaceAll(/^\||\|$/g, '')
    .split('|')
    .map((cell) => plain(cell));

/** `Day: Monday, Hours: 8 to 6` for each row, because Google reads no tables. */
function tableRows([header = '', , ...rows]: string[]): string[] {
  const names = tableCells(header);
  return rows.map((row) =>
    tableCells(row)
      .map((cell, index) => [names[index], cell].filter(Boolean).join(': '))
      .join(', '),
  );
}

/** Paragraphs, headings, lists and tables of a job's text, as the few tags Google reads. */
function bodyHtml(markdown: string): string {
  return markdown
    .replaceAll(/^(?:import|export) .*$/gm, '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split('\n');
      if (LIST_MARK.test(block)) return htmlList(listItems(block));
      if (lines[0]?.includes('|') && /^[\s:|-]+$/.test(lines[1] ?? '')) {
        return htmlList(tableRows(lines));
      }
      return `<p>${escapeHtml(plain(lines.map((line) => line.replace(/^#+\s*/, '')).join(' ')))}</p>`;
    })
    .join('');
}

/** Everything the job page says, as Google asks of a JobPosting `description`. */
export function jobDescriptionHtml(
  job: Pick<JobData, 'description' | 'responsibilities' | 'qualifications'>,
  body: string,
  headings: { responsibilities: string; qualifications: string },
): string {
  const section = (heading: string, items: string[]) =>
    items.length > 0 ? `<p>${escapeHtml(heading)}</p>${htmlList(items)}` : '';
  return [
    `<p>${escapeHtml(job.description)}</p>`,
    bodyHtml(body),
    section(headings.responsibilities, job.responsibilities),
    section(headings.qualifications, job.qualifications),
  ].join('');
}
