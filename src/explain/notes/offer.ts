import type { AreaNote, ListNote, PageNote, PlansNote, SideNote } from '@explain/types';

/** Paths explained by the notes below. */
export const offerPaths = ['/services/*', '/locations/*', '/pricing/', '/case-studies/*'];

/** The pages about what you sell: services, locations, prices and finished work. */
export interface OfferNotes {
  servicesTitle: string;
  servicesIntro: PageNote;
  servicesList: ListNote;
  serviceTitle: string;
  serviceIntro: PageNote;
  serviceIncluded: AreaNote;
  serviceText: AreaNote;
  serviceOthers: AreaNote;

  locationsTitle: string;
  locationsIntro: PageNote;
  locationsList: ListNote;
  locationTitle: string;
  locationIntro: PageNote;
  locationVisit: AreaNote;
  locationText: AreaNote;
  locationServices: AreaNote;
  locationOthers: AreaNote;

  pricingTitle: string;
  pricingIntro: PageNote;
  pricingPlans: PlansNote;
  pricingComparison: AreaNote;
  pricingQuestions: AreaNote;

  caseStudiesTitle: string;
  caseStudiesIntro: PageNote;
  caseStudiesNewest: AreaNote;
  caseStudiesList: ListNote;
  caseStudyTitle: string;
  caseStudyIntro: PageNote;
  caseStudyText: SideNote;
}
