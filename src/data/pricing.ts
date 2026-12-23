import type { Locale } from '@i18n/index';
import type { FaqItemContent, Plan, PlanComparisonRow } from '@utils/section-types';

/**
 * Tier copy for the pricing page. A plan's button leads to `href`, else to
 * `siteData.primaryAction` when it has a `ctaLabel`, else to the contact page as
 * "Talk to sales", with `?plan=<slug>` added.
 */
export interface PricingPlan extends Omit<Plan, 'cta'> {
  slug: string;
  /** A path without locale prefix (`/contact/`) or a full URL, such as a signup page. */
  href?: string;
  /**
   * Numeric price for the structured data. Leave it out when the price is on request: `'0'`
   * tells search engines that the plan is free.
   */
  amount?: string;
  currency: string;
  ctaLabel?: string;
}

export interface PricingContent {
  /** Shipped example plans and questions. Remove the flag when you write your own. */
  sample?: boolean;
  plans: PricingPlan[];
  /** A table under the plans on the pricing page. Leave it out when the lists say enough. */
  comparison?: PlanComparisonRow[];
  faqs: FaqItemContent[];
}

/** Per-locale pricing copy. Typed `Record<Locale, …>` so a new locale must provide it. */
export const pricingByLocale: Record<Locale, PricingContent> = {
  en: {
    sample: true,
    plans: [
      {
        slug: 'quick-fix',
        name: 'Quick fix',
        price: '$18',
        description: 'One small repair while you wait. No appointment needed.',
        features: [
          'A puncture, a brake cable or loose gears',
          'Tires pumped to the right pressure',
          'Done in about twenty minutes',
        ],
        ctaLabel: 'Book a quick fix',
        amount: '18',
        currency: 'USD',
      },
      {
        slug: 'full-service',
        name: 'Full service',
        price: '$95',
        description: 'Most people choose this once a year. Ready the same evening.',
        features: [
          'Taken apart, cleaned and oiled',
          'Brakes, gears and wheels adjusted',
          'Worn parts shown to you before we replace them',
          'A test ride before you get it back',
        ],
        ctaLabel: 'Book a full service',
        highlighted: true,
        amount: '95',
        currency: 'USD',
      },
      {
        slug: 'wheel-building',
        name: 'Wheel building',
        price: 'Ask us',
        description: 'The price depends on the rim, the hub and how you ride.',
        features: [
          'Built by hand for your weight and your roads',
          'Checked again after your first month',
          'Ready in about a week',
        ],
        ctaLabel: 'Ask about wheels',
        currency: 'USD',
      },
    ],
    comparison: [
      { feature: 'How long it takes', values: ['20 minutes', 'One day', 'About a week'] },
      { feature: 'Appointment', values: ['Not needed', 'The day before', 'We set a date'] },
      { feature: 'A test ride at the end', values: ['No', 'Yes', 'Yes'] },
      { feature: 'What we lend you', values: ['Nothing', 'A bike', 'A spare wheel'] },
    ],
    faqs: [
      {
        question: 'Is the price the same for every bike?',
        answer: 'Yes. A cargo bike or an electric one costs the same labor as a city bike.',
      },
      {
        question: 'How much do parts cost?',
        answer: 'You pay the price on the label. We show it to you before we order anything.',
      },
      {
        question: 'When do I pay?',
        answer: 'When you collect the bike, by card or in cash.',
      },
    ],
  },
  es: {
    sample: true,
    plans: [
      {
        slug: 'quick-fix',
        name: 'Arreglo rápido',
        price: '$18',
        description: 'Una reparación pequeña mientras espera. Sin cita previa.',
        features: [
          'Un pinchazo, un cable de freno o un cambio flojo',
          'Ruedas con la presión correcta',
          'Listo en unos veinte minutos',
        ],
        ctaLabel: 'Pedir un arreglo',
        amount: '18',
        currency: 'USD',
      },
      {
        slug: 'full-service',
        name: 'Revisión completa',
        price: '$95',
        description: 'Lo más pedido, una vez al año. Lista esa misma tarde.',
        features: [
          'Desmontada, limpia y engrasada',
          'Frenos, cambios y ruedas ajustados',
          'Le enseñamos las piezas gastadas antes de cambiarlas',
          'Una prueba en la calle antes de entregarla',
        ],
        ctaLabel: 'Pedir una revisión',
        highlighted: true,
        amount: '95',
        currency: 'USD',
      },
      {
        slug: 'wheel-building',
        name: 'Ruedas a medida',
        price: 'A medida',
        description: 'El precio depende de la llanta, el buje y su forma de montar.',
        features: [
          'Hechas a mano para su peso y sus calles',
          'Revisadas otra vez tras el primer mes',
          'Listas en una semana, más o menos',
        ],
        ctaLabel: 'Preguntar por ruedas',
        currency: 'USD',
      },
    ],
    comparison: [
      { feature: 'Cuánto tarda', values: ['20 minutos', 'Un día', 'Una semana'] },
      { feature: 'Cita previa', values: ['No hace falta', 'El día antes', 'La acordamos'] },
      { feature: 'Una prueba en la calle', values: ['No', 'Sí', 'Sí'] },
      { feature: 'Qué le prestamos', values: ['Nada', 'Una bici', 'Una rueda'] },
    ],
    faqs: [
      {
        question: '¿El precio es igual para todas las bicis?',
        answer: 'Sí. Una bici de carga o eléctrica cuesta el mismo trabajo que una de ciudad.',
      },
      {
        question: '¿Cuánto cuestan las piezas?',
        answer: 'Usted paga el precio de la etiqueta. Se lo enseñamos antes de pedir nada.',
      },
      {
        question: '¿Cuándo pago?',
        answer: 'Al recoger la bici, con tarjeta o en efectivo.',
      },
    ],
  },
};
