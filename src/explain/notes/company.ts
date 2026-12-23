import type { AreaNote, ListNote, PageNote } from '@explain/types';

/** Paths explained by the notes below. */
export const companyPaths = [
  '/about/',
  '/team/',
  '/careers/*',
  '/changelog/',
  '/contact/',
  '/faq/',
];

/** The pages about the business itself. */
export interface CompanyNotes {
  aboutTitle: string;
  aboutIntro: PageNote;
  aboutStory: AreaNote;
  aboutValues: AreaNote;
  teamTitle: string;
  teamIntro: PageNote;
  teamPeople: ListNote;
  careersTitle: string;
  careersIntro: PageNote;
  careersJobs: AreaNote;
  careersClosing: AreaNote;
  jobTitle: string;
  jobIntro: PageNote;
  jobFacts: AreaNote;
  jobTasks: AreaNote;
  jobPerson: AreaNote;
  jobMore: AreaNote;
  jobClosing: AreaNote;
  changelogTitle: string;
  changelogIntro: PageNote;
  changelogEntries: ListNote;
  contactTitle: string;
  contactIntro: PageNote;
  contactForm: ListNote;
  contactPlaces: AreaNote;
  faqTitle: string;
  faqIntro: PageNote;
  faqList: ListNote;
}
