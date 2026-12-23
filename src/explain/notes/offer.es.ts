import type { OfferNotes } from './offer';

const nbsp = '\u{A0}';

export default {
  servicesTitle: 'Ponga todo lo que vende en una página.',
  servicesIntro: {
    lead: 'Aquí se busca lo que hace falta y cuánto cuesta. Si vende una sola cosa, quite estas páginas y cuéntelo en la portada.',
    where: { text: 'Active o quite estas páginas en', path: 'src/data/site-data.ts' },
  },
  servicesList: {
    under: 'h1',
    text: 'Cada servicio es un archivo. Con él salen esta línea y su propia página.',
    where: { text: 'Añada un archivo por servicio en', path: 'src/data/services/' },
    rows: [
      {
        title: 'El orden',
        description: 'Empiece por lo que más le piden. Un número en cada archivo marca su lugar.',
        detail: 'Se llama «order» en el archivo',
      },
      {
        title: 'La frase',
        description: 'Diga qué se hace, no lo bien que lo hace. Basta una frase.',
        detail: 'Se llama «summary» en el archivo',
      },
      {
        title: 'El precio',
        description: 'Ponga un número, o desde cuánto. Nadie debería llamar para saberlo.',
        detail: 'Se llama «price» en el archivo',
      },
    ],
  },
  serviceTitle: 'Un servicio, una página.',
  serviceIntro: {
    lead: 'Quien busca este servicio llega aquí sin pasar por la portada. Diga qué se hace y cuándo está listo. Después, ponga un solo botón con el paso siguiente.',
    where: { text: 'Escriba cada página en', path: 'src/data/services/' },
    action: { label: 'Diga el paso siguiente', href: '/contact/' },
  },
  serviceIncluded: {
    title: 'Diga qué incluye el precio.',
    text: 'Ponga el precio junto a la lista, para que se puedan valorar a la vez.',
    where: { text: 'Se llaman «price» y «features» en', path: 'src/data/services/' },
    size: 'section',
    lines: [
      'Empiece por lo que más le preguntan por teléfono.',
      'Escriba cada línea como algo que se recibe.',
      'Nombre lo que se paga aparte, si se suele dar por hecho.',
      'No pase de seis líneas.',
    ],
  },
  serviceText: {
    title: 'Responda lo que le preguntan en persona.',
    text: 'Esta parte es texto libre, con sus propios títulos. Bastan dos cortos.',
    where: { text: 'Escríbalo debajo de los ajustes en', path: 'src/data/services/' },
    size: 'section',
    points: [
      { title: 'El día', description: 'Cuándo venir, qué traer y cuándo está listo.' },
      { title: 'La sorpresa', description: 'Qué hace usted cuando el trabajo resulta mayor.' },
    ],
  },
  serviceOthers: {
    title: 'Ayude a quien abrió la página equivocada.',
    text: 'Estos son sus otros servicios. Nunca tiene que actualizar esta lista.',
    where: { text: 'Siguen el orden que indique en', path: 'src/data/services/' },
    size: 'section',
    points: [
      {
        title: 'Se completa sola',
        description: 'Añada un servicio y aparecerá aquí, en las páginas de los demás.',
      },
      {
        title: 'Se detiene en tres',
        description: 'Una lista más larga obliga a elegir otra vez desde cero.',
      },
    ],
  },

  locationsTitle: 'Muestre todas sus sedes.',
  locationsIntro: {
    lead: 'Se busca la sede más cercana y si está abierta. Use esta página si tiene dos o más. Con una, basta la página de contacto.',
    where: { text: 'Active o quite estas páginas en', path: 'src/data/site-data.ts' },
  },
  locationsList: {
    under: 'h1',
    text: 'Cada sede es un archivo. Lo que escriba ahí sale aquí, en su propia página y en la de contacto.',
    where: { text: 'Añada un archivo por sede en', path: 'src/data/locations/' },
    points: [
      {
        title: 'El nombre',
        description:
          'Use el barrio o la calle, como lo dice la gente. «Centro» es mejor que «Sede 2».',
      },
      {
        title: 'La dirección',
        description: 'Escríbala como está en el edificio, para que un mapa la encuentre.',
      },
      {
        title: 'El horario',
        description: 'Aquí solo salen los días que abre. La página de la sede muestra el resto.',
      },
      {
        title: 'El teléfono',
        description:
          'Dé a cada sede su número, si lo tiene. En un teléfono, basta tocarlo para llamar.',
      },
    ],
  },
  locationTitle: 'Ayude a encontrar la puerta.',
  locationIntro: {
    lead: 'Esta página es para quien busca cerca y quizá ya va de camino. Diga dónde está la sede a partir de un lugar conocido.',
    where: { text: 'Escriba cada página en', path: 'src/data/locations/' },
    action: { label: 'Diga el paso siguiente', href: '/contact/' },
  },
  locationVisit: {
    title: 'Diga dónde está y cuándo abre.',
    text: 'Compruebe el horario antes de cada festivo. Una puerta cerrada le cuesta un cliente.',
    where: { text: 'Cambie la dirección y el horario en', path: 'src/data/locations/' },
    size: 'section',
    points: [
      {
        title: 'Una línea para varios días',
        description: 'Ponga «Mo-Fr 09:00-17:00» en el archivo. La página lo convierte en palabras.',
      },
      {
        title: 'Los días que cierra',
        description: 'No los ponga en el archivo. La página dirá que está cerrado.',
      },
    ],
  },
  locationText: {
    title: `Cuente lo que un mapa no${nbsp}dice.`,
    text: 'Esta parte es texto libre, con sus propios títulos.',
    where: { text: 'Escríbalo debajo de los ajustes en', path: 'src/data/locations/' },
    size: 'section',
    points: [
      { title: 'La puerta', description: 'Cuál es, y si hay escalones.' },
      { title: 'El carro', description: 'Dónde estacionar, o que no hay dónde.' },
    ],
  },
  locationServices: {
    title: 'Diga qué se ofrece aquí.',
    text: 'Si una sede hace menos que las demás, dígalo antes de que alguien haga el viaje.',
    where: { text: 'Nombre sus servicios en', path: 'src/data/locations/' },
    size: 'section',
    rows: [
      {
        title: 'El nombre',
        description: 'Lleva a la página de ese servicio, así no tiene que repetir nada.',
      },
      {
        title: 'La frase',
        description: 'También viene de esa página. Cámbiela una vez y cambia en todas partes.',
      },
    ],
  },
  locationOthers: {
    title: 'Señale la siguiente más cercana.',
    text: 'Es para quien abrió la sede equivocada. Nunca tiene que actualizarla.',
    where: { text: 'El orden se indica en', path: 'src/data/locations/' },
    size: 'section',
    points: [
      {
        title: 'Solo si hay otra',
        description: 'Con una única sede, esta área no aparece.',
      },
    ],
  },

  pricingTitle: `Diga cuánto se paga y${nbsp}qué se recibe a cambio.`,
  pricingIntro: {
    lead: 'Use esta frase para lo que está incluido y lo que va aparte. Quite la página solo si presupuesta cada trabajo a mano.',
    where: { text: 'Cambie los precios en', path: 'src/data/pricing.ts' },
  },
  pricingPlans: {
    under: 'h1',
    plans: [
      {
        name: 'La pequeña',
        price: 'Bajo',
        description: 'Lo mínimo que se puede gastar y aun así quedar contento.',
        features: [
          'Escriba de tres a cinco líneas',
          'Nombre cosas que se puedan ver',
          'Diga cuánto tarda',
        ],
        cta: { label: 'Diga qué pasa después', href: '#questions' },
      },
      {
        name: 'La habitual',
        price: 'Normal',
        description: 'Lo que debería elegir la mayoría. Solo esta lleva un botón relleno.',
        features: [
          'Empiece por lo que no tiene la pequeña',
          'Siga el mismo orden en cada lista, para que se puedan comparar',
          'Quite lo que todos dan por hecho',
          'Evite palabras que solo usa usted',
        ],
        cta: { label: 'Use un verbo aquí', href: '#questions' },
        highlighted: true,
      },
      {
        name: 'La abierta',
        price: 'A medida',
        description: 'Para lo que no puede calcular antes. Diga qué cambia el precio.',
        features: [
          'Diga qué necesita saber primero',
          'Diga cuándo dará el número',
          'Ponga un ejemplo, si lo tiene',
        ],
        cta: { label: 'Invite a preguntar', href: '#questions' },
      },
    ],
  },
  pricingComparison: {
    title: 'Compare solo lo que es diferente.',
    text: 'Use esta tabla cuando las listas no bastan para elegir. Con uno o dos precios, quítela.',
    where: { text: 'Se llama «comparison» en', path: 'src/data/pricing.ts' },
    size: 'section',
    comparison: {
      plans: ['La pequeña', 'La habitual', 'La abierta'],
      rows: [
        { feature: 'Cuánto tarda', values: ['En minutos', 'En días', 'Un cálculo'] },
        { feature: 'Qué hay que hacer', values: ['Nada', 'Pedir día', 'Hablar antes'] },
        { feature: 'Lo que solo incluyen algunas', values: ['No', 'Sí', 'Sí'] },
        { feature: 'Lo que incluyen todas', values: ['No lo ponga', 'No lo ponga', 'No lo ponga'] },
      ],
    },
  },
  pricingQuestions: {
    title: 'Resuelva aquí las dudas sobre el dinero.',
    text: 'Bastan tres o cuatro respuestas. Van junto al precio, no en otra página.',
    where: { text: 'Cámbielas en', path: 'src/data/pricing.ts' },
    size: 'section',
    questions: [
      {
        question: '¿Qué se quiere saber primero?',
        answer: 'Qué se paga aparte, cuándo se paga y si el precio todavía puede cambiar.',
      },
      {
        question: '¿Y si mis precios cambian a menudo?',
        answer: 'Ponga el más bajo con «desde» y diga qué lo hace subir.',
      },
      {
        question: '¿Dónde van las demás preguntas?',
        answer: 'En la página de preguntas. Esas están en src/data/faqs.ts.',
      },
    ],
  },

  caseStudiesTitle: 'Muestre trabajos terminados.',
  caseStudiesIntro: {
    lead: 'Aquí se busca un trabajo parecido al propio. Hasta tener uno real, quite esta página.',
    where: { text: 'Active o quite estas páginas en', path: 'src/data/site-data.ts' },
  },
  caseStudiesNewest: {
    title: 'Cuente aquí mismo la más nueva.',
    text: 'Tres textos cortos, para conocer la historia sin hacer clic. Para empezar basta una buena.',
    where: { text: 'Se llaman «before», «work» y «after» en', path: 'src/data/case-studies/' },
    size: 'section',
    story: [
      { name: 'Antes', text: 'El problema, tal como lo contó el cliente.' },
      { name: 'El trabajo', text: 'Lo que usted hizo y cambió el resultado.' },
      { name: 'Después', text: 'Qué puede hacer otra vez y cuánto se tardó.' },
    ],
  },
  caseStudiesList: {
    under: 'h1',
    text: 'Las historias anteriores siguen aquí, solas. Añada la siguiente cuando la tenga.',
    where: { text: 'Añada un archivo por historia en', path: 'src/data/case-studies/' },
    rows: [
      {
        title: 'El título dice qué cambió',
        description:
          'El nombre de un cliente dice poco. Ponga para quién fue en la frase de al lado.',
        detail: 'La más nueva de ellas va primero',
      },
    ],
  },
  caseStudyTitle: 'Diga en el título qué cambió.',
  caseStudyIntro: {
    lead: 'Una frase más: para quién fue y cómo lo usa. Aquí se decide si la historia trata de alguien parecido.',
    where: { text: 'Escriba cada historia en', path: 'src/data/case-studies/' },
  },
  caseStudyText: {
    text: 'Empiece por el problema, cuente la decisión difícil y termine con lo que cambió. Si el cliente prefiere no dar su nombre, ponga «una familia de cuatro».',
    where: {
      text: 'Puede añadir una foto ancha, números que midió y una frase del cliente en',
      path: 'src/data/case-studies/',
    },
  },
} satisfies OfferNotes;
