import type { Locale } from '@i18n/index';

export interface FaqItem {
  question: string;
  answer: string;
  /** Optional grouping label. Items with the same category render together. */
  category?: string;
  /** Shipped example text. Remove the flag when you write your own. */
  sample?: boolean;
}

/**
 * FAQs displayed on `/faq/`, per locale; the first four also on the homepage. They also feed the FAQPage JSON-LD
 * schema so answers can appear as rich results in search. Keep answers
 * concise and factual — avoid marketing language which Google may strip.
 * Typed `Record<Locale, …>` so adding a locale fails the build until its FAQs exist.
 */
export const faqsByLocale: Record<Locale, FaqItem[]> = {
  en: [
    {
      sample: true,
      category: 'Before you come',
      question: 'Do I need an appointment?',
      answer:
        'Not for a quick fix. For a full service, book the day before so we can keep a stand free and have it ready the same evening.',
    },
    {
      sample: true,
      category: 'Before you come',
      question: 'Do you repair electric bikes?',
      answer:
        'Yes, every brand. Bring the charger and the battery key with you, because we need both to run the tests.',
    },
    {
      sample: true,
      category: 'Prices',
      question: 'What if it costs more than you said?',
      answer: 'We call you first. If you say no, you pay only for the work already done.',
    },
    {
      sample: true,
      category: 'Before you come',
      question: 'Can I wait in the shop?',
      answer: 'Of course. There is a bench, coffee, and a good view of the work.',
    },
    {
      sample: true,
      category: 'Prices',
      question: 'How can I pay?',
      answer: 'By card or in cash, when you collect the bike.',
    },
    {
      sample: true,
      category: 'After the repair',
      question: 'What if the same thing breaks again?',
      answer:
        'Within three months we repair the same part again for free. Bring the bike and we look at it the same day.',
    },
    {
      sample: true,
      category: 'After the repair',
      question: 'How long can I leave the bike with you?',
      answer: 'Two weeks after it is ready. We send you a message before we ask for storage money.',
    },
  ],
  es: [
    {
      sample: true,
      category: 'Antes de venir',
      question: '¿Necesito cita?',
      answer:
        'Para un arreglo rápido, no. Para una revisión completa, pida cita el día anterior y así la tendremos lista esa misma tarde.',
    },
    {
      sample: true,
      category: 'Antes de venir',
      question: '¿Reparan bicis eléctricas?',
      answer:
        'Sí, de todas las marcas. Traiga el cargador y la llave de la batería, porque necesitamos las dos cosas para las pruebas.',
    },
    {
      sample: true,
      category: 'Precios',
      question: '¿Y si cuesta más de lo que dijeron?',
      answer: 'Le llamamos antes. Si dice que no, paga solo el trabajo ya hecho.',
    },
    {
      sample: true,
      category: 'Antes de venir',
      question: '¿Puedo esperar en el taller?',
      answer: 'Claro. Hay un banco, café y buenas vistas al trabajo.',
    },
    {
      sample: true,
      category: 'Precios',
      question: '¿Cómo puedo pagar?',
      answer: 'Con tarjeta o en efectivo, al recoger la bici.',
    },
    {
      sample: true,
      category: 'Después de la reparación',
      question: '¿Y si se rompe otra vez lo mismo?',
      answer:
        'Durante tres meses reparamos gratis la misma pieza. Traiga la bici y la miramos el mismo día.',
    },
    {
      sample: true,
      category: 'Después de la reparación',
      question: '¿Cuánto tiempo pueden guardarme la bici?',
      answer: 'Dos semanas desde que está lista. Le avisamos antes de cobrar por guardarla.',
    },
  ],
};
