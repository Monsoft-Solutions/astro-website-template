import type { CompanyNotes } from './company';

const nbsp = '\u{A0}';
const words = { text: 'Cambie los textos en', path: 'src/i18n/es.ts' };
/** Textos con un solo nombre en el catálogo. */
const named = (name: string) => ({ text: `Busque «${name}» en`, path: words.path });
const jobs = 'src/data/jobs/';

export default {
  aboutTitle: `Diga en qué cree, no${nbsp}en qué año empezó.`,
  aboutIntro: {
    lead: 'Esta página se abre cuando alguien está casi convencido y quiere saber con quién trata. Diga qué hace, cuántos son y para quién trabaja.',
    where: words,
  },
  aboutStory: {
    title: 'Cuente por qué empezó, en tres pasos.',
    text: 'Quite esta área si la historia es solo «vimos una oportunidad». Nadie la echará de menos.',
    where: { text: 'Busque «about» y después «story» en', path: words.path },
    size: 'section',
    story: [
      {
        name: 'Al principio',
        text: 'Qué le molestó tanto como para empezar. Basta un momento real.',
      },
      { name: 'Luego', text: 'Qué cambió cuando llegaron los clientes o los compañeros.' },
      {
        name: 'Hoy',
        text: 'Qué sigue haciendo igual. Así se sabe qué esperar de usted.',
      },
    ],
  },
  aboutValues: {
    title: 'Convierta cada valor en algo que se pueda comprobar.',
    text: '«Calidad» y «honestidad» no dicen nada, porque nadie promete lo contrario. Bastan tres o cuatro reglas.',
    where: { text: 'Busque «about» y después «values» en', path: words.path },
    size: 'section',
    points: [
      {
        title: 'Empiece con un verbo',
        description: '«Le enseñamos la pieza gastada» es una promesa. «Transparencia» no.',
      },
      {
        title: 'Diga cuánto le cuesta',
        description: 'Una regla que nunca le hace perder una venta todavía no es una regla.',
      },
      {
        title: 'Déjela si hoy es verdad',
        description: 'Los clientes la pondrán a prueba. Quite lo que solo espera hacer.',
      },
      {
        title: 'Pregunte a su equipo',
        description: 'Si nadie puede repetir la regla de memoria, es demasiado larga.',
      },
    ],
  },

  teamTitle: 'Muestre quién abrirá la puerta.',
  teamIntro: {
    lead: 'Se confía más en un nombre que en un logotipo. Use esta página si los clientes ven a su equipo o hablan con él, aunque el equipo sea solo usted.',
    where: { text: 'Active o quite esta página en', path: 'src/data/site-data.ts' },
  },
  teamPeople: {
    under: 'h1',
    text: 'Ponga a las personas que tratan con los clientes. Nadie necesita ver la empresa entera.',
    where: { text: 'Añada un archivo por persona en', path: 'src/data/team/' },
    rows: [
      {
        title: 'El nombre',
        description:
          'El que usarán los clientes al preguntar. Se vuelve un enlace cuando esa persona publica un artículo.',
      },
      {
        title: 'El puesto',
        description:
          'Qué hace por el cliente, no lo que pone en el contrato. Después una o dos frases: qué se le da bien y qué vale la pena preguntarle.',
      },
      {
        title: 'La foto',
        description:
          'Hecha en el trabajo y con la misma luz para todos. No ponga ninguna hasta tener la de cada persona.',
      },
    ],
  },

  careersTitle: 'Cuente cómo es aquí una buena semana.',
  careersIntro: {
    lead: 'La persona que busca ya tiene trabajo. Esta página debe darle un motivo para escribirle. Quítela si nunca contrata.',
    where: { text: 'Active o quite esta página en', path: 'src/data/site-data.ts' },
  },
  careersJobs: {
    title: 'Ponga solo los puestos que quiere cubrir ahora.',
    text: 'Un puesto sale solo de la lista después de su último día. Uno viejo dice que nadie cuida esta página.',
    where: { text: 'Añada un archivo por puesto en', path: 'src/data/jobs/' },
    size: 'section',
    rows: [
      {
        title: 'El puesto',
        description:
          'El nombre que se busca en internet, una frase sobre el trabajo y después el lugar, el horario y el sueldo.',
      },
    ],
  },
  careersClosing: {
    title: 'Deje la puerta abierta.',
    text: 'Algunas de las mejores personas escriben cuando no hay un puesto para ellas. Quite esta área si nadie va a responder.',
    where: named('dontSeeRole'),
    size: 'section',
    action: { label: 'Invite a escribir', href: '/contact/' },
  },

  jobTitle: 'Use el nombre del puesto que la gente busca.',
  jobIntro: {
    lead: '«Mecánico de bicis» se encuentra, «ninja de las ruedas» no. Después diga en dos frases cuál es el trabajo y qué no pide. El botón abre su formulario o un correo.',
    where: { text: 'Escriba cada puesto en', path: jobs },
    action: { label: 'Diga el paso siguiente', href: '/contact/' },
  },
  jobFacts: {
    title: 'Primero los datos, también el sueldo.',
    text: 'Deciden si se sigue leyendo.',
    where: { text: 'Son «location», «employmentType» y «salary» en', path: jobs },
    size: 'section',
    story: [
      { name: 'Lugar', text: 'La ciudad, o «Remoto»' },
      { name: 'Contrato', text: 'Tiempo completo o medio' },
      { name: 'Sueldo', text: 'Un margen real' },
    ],
  },
  jobTasks: {
    title: 'Describa una semana normal, no una lista de deseos.',
    text: 'Empiece por lo que más tiempo ocupa.',
    where: { text: 'Se llama «responsibilities» en', path: jobs },
    size: 'section',
    lines: ['Ponga un verbo al principio', 'Cuente también lo aburrido', 'Quite «otras tareas»'],
  },
  jobPerson: {
    title: 'Pida solo lo imprescindible.',
    text: 'Cada línea de aquí aleja a alguien.',
    where: { text: 'Se llama «qualifications» en', path: jobs },
    size: 'section',
    lines: ['Pregunte qué se ha hecho ya', 'No pida años ni títulos', 'Bastan tres líneas'],
  },
  jobMore: {
    title: 'Cuente el resto como en la entrevista.',
    text: 'Los días, el lugar, las personas. Esta parte es texto libre, con sus propios títulos.',
    where: { text: 'Escríbalo debajo de los ajustes en', path: jobs },
    size: 'section',
    points: [
      {
        title: 'Los días',
        description: 'A qué hora se entra, a qué hora se sale y quién trabaja el fin de semana.',
      },
      {
        title: 'Qué pasa después',
        description:
          'Una llamada, un día de prueba pagado, una respuesta el viernes. Escríbalo en ese orden.',
      },
    ],
  },
  jobClosing: {
    title: 'Diga exactamente qué hay que enviar.',
    text: 'Nombre lo único que quiere leer y cuándo va a responder. Les ahorra una carta larga a los dos.',
    where: named('applyClosing'),
    size: 'section',
    action: { label: 'Repita el botón de arriba', href: '/careers/' },
  },

  changelogTitle: `Cuente qué cambió, y${nbsp}nadie tendrá que preguntar.`,
  changelogIntro: {
    lead: 'Un horario nuevo, un servicio nuevo, algo que ya no hace. Los clientes de siempre leen esta página, y a los nuevos les muestra que hay alguien.',
    where: { text: 'Active o quite esta página en', path: 'src/data/site-data.ts' },
  },
  changelogEntries: {
    under: 'h1',
    text: 'Con cuatro al año la página sigue viva. Si lo más nuevo tiene más de un año, quite la página.',
    where: { text: 'Añada un archivo por cambio en', path: 'src/data/changelog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'El cambio, en una frase completa',
        description:
          'Después, qué significa para el cliente. Importa menos el motivo que lo que ahora puede hacer.',
        detail: 'Aquí van el tipo de cambio y su fecha',
      },
      {
        title: 'Las malas noticias también van aquí',
        description: 'Diga qué ya no hace, desde cuándo y qué se puede hacer en su lugar.',
        detail: 'Lo más nuevo siempre va primero',
      },
      {
        title: '¿Hace software?',
        description:
          'Añada un número de versión a cada cambio. Aparece junto a la fecha y se puede enlazar.',
        detail: 'Aquí va la versión',
      },
    ],
  },

  contactTitle: 'Pida el mensaje, no «contacto».',
  contactIntro: {
    lead: 'Quien abre esta página ya ha decidido escribir. Diga cuándo responde y qué hacer si no se puede esperar.',
    where: words,
  },
  contactForm: {
    under: 'h1',
    text: 'Aquí van las otras formas de encontrarle: correo, teléfono, dirección. Ponga solo las que alguien atiende de verdad.',
    where: { text: 'Cámbielas en', path: 'src/data/site-data.ts' },
    form: {
      name: {
        label: 'Nombre',
        hint: 'Si el envío falla, todo lo escrito sigue en el formulario.',
      },
      email: {
        label: 'Correo',
        hint: 'La dirección se comprueba antes de enviar el mensaje.',
        value: 'ana.example.com',
        error: 'El error va debajo del campo y dice qué escribir, como nombre@example.com.',
      },
      message: {
        label: 'Mensaje',
        hint: 'Llega a su correo. Envíese una prueba antes de enseñar esta página.',
      },
      button: 'Ver el formulario real',
    },
  },
  contactPlaces: {
    title: 'Diga dónde se puede entrar.',
    text: 'Esta área aparece cuando ofrece algo más que un formulario: una tienda, una oficina, otra sede.',
    where: { text: 'Añada un archivo por lugar en', path: 'src/data/locations/' },
    size: 'section',
    points: [
      { title: 'La dirección', description: 'La misma que aparece en el mapa.' },
      { title: 'El horario', description: 'Cámbielo aquí antes que en el cartel de la puerta.' },
    ],
  },

  faqTitle: 'Dé aquí a cada pregunta su respuesta.',
  faqIntro: {
    lead: 'La portada muestra las primeras. Esta página las reúne todas, y es un buen enlace para enviar cuando alguien pregunta por correo.',
    where: { text: 'Escriba las preguntas en', path: 'src/data/faqs.ts' },
  },
  faqList: {
    under: 'h1',
    text: 'Ofrezca siempre una forma de preguntar lo que falta. Esos mensajes son sus próximas preguntas.',
    where: { text: 'Cambie esta frase en', path: 'src/i18n/es.ts' },
    questionGroups: [
      {
        category: 'Escribirlas',
        items: [
          {
            question: '¿Con qué palabras las escribo?',
            answer:
              'Con las del cliente. Copie la pregunta de un correo tal como llegó y corrija solo la ortografía.',
          },
          {
            question: '¿Y si la respuesta es no?',
            answer:
              'Diga primero «No» y después qué puede ofrecer. Les ahorra una llamada a todos.',
          },
          {
            question: '¿Cuántas son demasiadas?',
            answer:
              'Unas veinte. A partir de ahí ya nadie las lee, así que es mejor escribir un artículo.',
          },
        ],
      },
      {
        category: 'Ordenarlas',
        items: [
          {
            question: '¿En qué orden van?',
            answer:
              'Como aparecen en la vida real: antes de venir, precios, después. Ponga la misma categoría a las preguntas de un grupo y saldrán juntas.',
          },
          {
            question: '¿Cuáles salen en la portada?',
            answer:
              'Las cuatro primeras del archivo. Ponga ahí lo que se pregunta antes de comprar.',
          },
        ],
      },
      {
        category: 'Mantenerlas al día',
        items: [
          {
            question: '¿Cuándo cambio una respuesta?',
            answer:
              'El día que ya no es verdad. Un precio equivocado cuesta más que uno que falta, así que léalas todas dos veces al año.',
          },
          {
            question: '¿Cuándo quito una?',
            answer:
              'Cuando nadie la ha hecho en un año. Una página corta es más fácil de mantener al día.',
          },
        ],
      },
    ],
  },
} satisfies CompanyNotes;
