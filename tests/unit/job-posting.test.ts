import { siteData } from '@data/site-data';
import { buildJobPostingSchema, type JobPostingSchemaOptions } from '@utils/jsonld';
import { describe, expect, it } from 'vitest';

const job: JobPostingSchemaOptions = {
  title: 'Developer',
  description: 'Build things.',
  url: 'https://example.com/careers/developer/',
  site: siteData,
  datePosted: '2026-04-15T00:00:00.000Z',
  employmentType: 'FULL_TIME',
  location: { country: 'US' },
};

describe('job posting dates', () => {
  it('emits validThrough only when the job has one', () => {
    expect(buildJobPostingSchema(job)).not.toHaveProperty('validThrough');
    expect(
      buildJobPostingSchema({ ...job, validThrough: '2026-07-15T00:00:00.000Z' }),
    ).toMatchObject({
      datePosted: '2026-04-15T00:00:00.000Z',
      validThrough: '2026-07-15T00:00:00.000Z',
    });
  });
});

describe('job posting details', () => {
  it('marks remote roles and their applicant countries', () => {
    expect(
      buildJobPostingSchema({ ...job, remote: true, applicantLocationCountries: ['US'] }),
    ).toMatchObject({
      jobLocationType: 'TELECOMMUTE',
      applicantLocationRequirements: [{ '@type': 'Country', name: 'US' }],
    });
    expect(buildJobPostingSchema(job)).not.toHaveProperty('jobLocationType');
  });

  it('distinguishes a salary range from a single figure', () => {
    const salary = { currency: 'USD', minValue: 100, unitText: 'HOUR' as const };
    expect(buildJobPostingSchema({ ...job, baseSalary: salary })).toMatchObject({
      baseSalary: { value: { value: 100 } },
    });
    expect(
      buildJobPostingSchema({ ...job, baseSalary: { ...salary, maxValue: 200 } }),
    ).toMatchObject({ baseSalary: { value: { minValue: 100, maxValue: 200 } } });
  });
});

describe('job posting applications', () => {
  it('claims direct application only when the visitor is not sent to another site', () => {
    const own = `${siteData.url}/careers/developer/#apply`;
    expect(buildJobPostingSchema({ ...job, applyUrl: own })).toHaveProperty('directApply', true);
    expect(buildJobPostingSchema({ ...job, applyEmail: 'jobs@example.com' })).toHaveProperty(
      'directApply',
      true,
    );
    const external = buildJobPostingSchema({ ...job, applyUrl: 'https://boards.example.org/job' });
    expect(external).not.toHaveProperty('directApply');
    expect(external).toHaveProperty('applicationContact.url', 'https://boards.example.org/job');
  });
});
