/** Prop types of the building blocks in `src/components/sections/`. */
import type { ImageMetadata } from 'astro';

/**
 * An image imported from `@assets/…` (resized and converted at build) or the path of a file in
 * `public/` (served as it is).
 */
export type SectionImage = ImageMetadata | string;

export interface CtaLink {
  href: string;
  label: string;
}

export interface AreaImage {
  src: SectionImage;
  alt: string;
  width?: number;
  height?: number;
  /** Such as `object-top`, when the crop cuts the wrong part. */
  class?: string;
}

export interface HeroProps {
  title: string;
  description?: string;
  primaryCta?: CtaLink;
  secondaryCta?: CtaLink;
  /** A wide picture under the words. */
  image?: AreaImage;
}

export interface PointItem {
  title: string;
  description: string;
  href?: string;
}

export interface RowItem extends PointItem {
  /** Small lines under the sentence, such as a price or a date. */
  detail?: string | string[];
  /** Stands above the sentence, so the names keep one edge whether they have one or not. */
  image?: SectionImage;
}

export interface StoryStep {
  name: string;
  text: string;
}

export interface CtaBandProps {
  title: string;
  description?: string;
  primaryCta: CtaLink;
  secondaryCta?: CtaLink;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatarUrl?: SectionImage;
}

export interface TestimonialsProps {
  /** Read by screen readers only: the quote is its own headline. */
  title?: string;
  testimonials: TestimonialItem[];
}

export interface Plan {
  name: string;
  price: string;
  period?: string;
  description: string;
  features?: string[];
  cta: CtaLink;
  /** The one most customers should choose: its action is a button instead of a link. */
  highlighted?: boolean;
}

export interface PlanComparisonRow {
  feature: string;
  /** One per plan, in the same order. */
  values: string[];
}

export interface LogoCloudItem {
  name: string;
  src: SectionImage;
  href?: string;
  width: number;
  height: number;
}

export interface LogoCloudProps {
  title?: string;
  note?: string;
  logos: LogoCloudItem[];
}

export interface StatItem {
  value: string;
  label: string;
  description?: string;
}

export interface StatsProps {
  title?: string;
  note?: string;
  stats: StatItem[];
}

export interface FaqItemContent {
  question: string;
  answer: string;
}

export interface FaqGroup {
  category?: string;
  items: FaqItemContent[];
}

export interface FaqAccordionProps {
  groups: FaqGroup[];
  /** Level of the category names, one below the headline above them. */
  heading?: 'h2' | 'h3';
  /** Show the first answer, where it helps to see that the rows open. */
  openFirst?: boolean;
}
