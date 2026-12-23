import type { Feature } from '@utils/features';
import type {
  CtaLink,
  FaqGroup,
  FaqItemContent,
  Plan,
  PlanComparisonRow,
  PointItem,
  RowItem,
  StoryStep,
} from '@utils/section-types';

import type { CompanyNotes } from './notes/company';
import type { OfferNotes } from './notes/offer';
import type { ReadingNotes } from './notes/reading';

/** The file to open, after a few words such as “Change it in”. */
export interface Where {
  text: string;
  /** Checked by `tests/unit/explain.test.ts`: a moved file must not leave a wrong note behind. */
  path: string;
}

/** What an area is for, shown with the same building blocks as the area itself. */
export interface AreaNote {
  title: string;
  text: string;
  where: Where;
  /** As the area it stands for: `section` for the smaller headline of an inner page. */
  size?: 'section';
  points?: PointItem[];
  rows?: RowItem[];
  rowSize?: 'small';
  lines?: string[];
  story?: StoryStep[];
  plans?: Plan[];
  comparison?: { plans: string[]; rows: PlanComparisonRow[] };
  questions?: FaqItemContent[];
  questionGroups?: FaqGroup[];
  form?: FormNote;
  /** `href` without locale. */
  action?: CtaLink;
}

/** An area right under the page's `h1`, which has no headline of its own. */
export interface ListNote extends Omit<AreaNote, 'title' | 'size' | 'plans'> {
  under: 'h1';
}

/** Plans right under the `h1`. They need every column, so a note would push them down. */
export interface PlansNote {
  under: 'h1';
  plans: Plan[];
}

/**
 * The top of an inner page: the sentence under its headline, the file to open, and the buttons
 * when the page has some. Each `href` without locale.
 */
export interface PageNote {
  lead: string;
  where: Where;
  action?: CtaLink;
  more?: CtaLink & { feature?: Feature };
}

/** Beside text that stays as it is. */
export interface SideNote {
  text: string;
  where: Where;
}

export interface QuoteNote {
  title: string;
  quote: string;
  name: string;
  role: string;
  text: string;
  where: Where;
}

/** One mistake is shown on purpose, so people see what a good error message says. */
export interface FormNote {
  name: { label: string; hint: string };
  email: { label: string; hint: string; value: string; error: string };
  message: { label: string; hint: string };
  /** Switches to the example, where the form works. */
  button: string;
}

export interface IntroNote {
  text: string;
  action: CtaLink;
  /** Switches to the example. */
  example: string;
}

/** One entry per place in the site that explains itself, each complete in every language. */
export interface ExplainNotes extends OfferNotes, CompanyNotes, ReadingNotes {
  action: CtaLink;
  heroTitle: string;
  heroIntro: IntroNote;
  features: AreaNote;
  services: AreaNote;
  work: AreaNote;
  testimonials: QuoteNote;
  pricing: AreaNote;
  questions: AreaNote;
  posts: AreaNote;
  homeTeam: AreaNote;
  homePlaces: AreaNote;
  contact: AreaNote;
  /** The area that ends an inner page with a button. */
  closing: AreaNote;
  footer: SideNote;
  address: string;
  notice: string;
}

export interface ExplainCatalog {
  switch: { legend: string; explain: string; example: string };
  notes: ExplainNotes;
}
