import company from './notes/company.es';
import offer from './notes/offer.es';
import reading from './notes/reading.es';
import type { ExplainCatalog } from './types';

export default (templateUrl: string): ExplainCatalog => ({
  switch: { legend: 'Qué muestra cada área', explain: 'Explicación', example: 'Ejemplo' },
  notes: {
    ...offer,
    ...company,
    ...reading,
    action: { label: 'Usar la plantilla', href: templateUrl },
    heroTitle: 'Diga lo que hace, con las palabras de sus clientes.',
    heroIntro: {
      text: 'Es lo primero que se lee: muestre que este es el lugar correcto. SiteTemplate es un sitio web gratuito y de código abierto donde cada área se explica sola.',
      action: { label: 'Usar la plantilla', href: templateUrl },
      example: 'Ver un ejemplo',
    },
    features: {
      title: 'Cuente qué recibe la gente, no cómo funciona.',
      text: 'Estos seis puntos son lo que le da esta plantilla. En su sitio, ponga seis o menos.',
      where: { text: 'Active o quite áreas enteras en', path: 'src/data/site-data.ts' },
      points: [
        {
          title: 'Un blog',
          description: 'Responde a lo que buscan sus clientes. Quítelo si nadie va a escribir.',
        },
        {
          title: 'Dos idiomas',
          description: 'Inglés y español vienen listos. Quite uno o añada otro.',
        },
        {
          title: 'Un formulario que funciona',
          description: 'Comprueba cada respuesta, bloquea el spam y le envía un correo.',
        },
        {
          title: 'Visible en buscadores',
          description: 'Títulos, descripciones y mapa del sitio se crean y se revisan solos.',
        },
        {
          title: 'Visitas con permiso',
          description: 'Cuenta las visitas solo cuando la persona acepta.',
        },
        {
          title: 'Páginas rápidas',
          description: 'Las páginas se preparan antes, así que abren rápido con poca señal.',
        },
      ],
    },
    services: {
      title: 'Ponga a cada servicio el nombre que la gente busca.',
      text: 'Use esta área si vende dos cosas o más. Si vende una, quítela y deje que la portada haga el trabajo.',
      where: { text: 'Añada un archivo por servicio en', path: 'src/data/services/' },
      rows: [
        {
          title: 'El nombre',
          description:
            'Dos o tres palabras claras. «Reparar tejados» es mejor que «Soluciones para cubiertas».',
        },
        {
          title: 'La promesa',
          description: 'Una frase sobre qué cambia cuando el trabajo está terminado.',
        },
        {
          title: 'Los límites',
          description: 'Diga para quién no es. Les ahorra una llamada a los dos.',
        },
      ],
    },
    work: {
      title: 'Muestre un trabajo, del primer problema al final.',
      text: 'Un trabajo bien contado vale más que diez logotipos. Quite esta área hasta que tenga uno real.',
      where: { text: 'Escriba cada historia en', path: 'src/data/case-studies/' },
      story: [
        {
          name: 'Antes',
          text: 'Qué iba mal y cuánto le costaba al cliente en tiempo, dinero o sueño.',
        },
        {
          name: 'El trabajo',
          text: 'Qué hizo y en qué orden. Cuente la decisión difícil.',
        },
        {
          name: 'Después',
          text: 'Qué cambió. Use un número solo si lo midió y el cliente está de acuerdo.',
        },
      ],
    },
    testimonials: {
      title: 'Testimonios',
      quote:
        'Use una o dos frases que un cliente dijo de verdad. Elija las que cuentan qué cambió, no las que dicen lo amable que es usted.',
      name: 'Nombre completo',
      role: 'Su puesto y dónde trabaja',
      text: 'Pida permiso por escrito. Nunca invente una: es mejor no tener nada, así que quite esta área hasta tener una frase real.',
      where: { text: 'Añada un archivo por frase en', path: 'src/data/testimonials/' },
    },
    pricing: {
      title: 'Publique un precio, aunque sea «desde».',
      text: 'Quien no encuentra un precio suele irse. Quite esta área solo si presupuesta cada trabajo a mano.',
      where: { text: 'Cámbielo en', path: 'src/data/pricing.ts' },
      plans: [
        {
          name: 'Primera opción',
          price: 'Bajo',
          description: 'Lo más pequeño y útil que vende. Permite probar sin una reunión.',
          cta: { label: 'Nombre el paso siguiente', href: '#contact' },
        },
        {
          name: 'Segunda opción',
          price: 'Normal',
          description: 'Lo que debería elegir la mayoría. Dígalo en esta misma frase.',
          cta: { label: 'Use un verbo aquí', href: '#contact' },
        },
        {
          name: 'Tercera opción',
          price: 'A medida',
          description:
            'Para lo que no puede calcular antes. Diga qué lo hace más caro o más barato.',
          cta: { label: 'Invite a preguntar', href: '#contact' },
        },
      ],
    },
    questions: {
      title: 'Responda lo que se pregunta antes de comprar.',
      text: 'Saque las preguntas de su correo, no de su cabeza. Con cinco basta.',
      where: { text: 'Cámbielas en', path: 'src/data/faqs.ts' },
      questions: [
        {
          question: '¿Cuánto debe durar una respuesta?',
          answer:
            'Dos o tres frases. Ponga primero el sí, el no o el número, y después el motivo. Si hace falta más, escriba un artículo y enlácelo.',
        },
        {
          question: '¿Debo hablar de devoluciones?',
          answer:
            'Sí. Aquí se buscan las respuestas incómodas. Unas condiciones claras dan más confianza que una promesa.',
        },
        {
          question: '¿Cuándo puedo quitar esta área?',
          answer:
            'Cuando nadie le ha preguntado dos veces lo mismo. Añádala más adelante, cuando ocurra.',
        },
        {
          question: '¿Cómo la traduzco?',
          answer:
            'Cada pregunta tiene su versión en inglés y en español en el mismo archivo. Los botones y menús se traducen en src/i18n/.',
        },
      ],
    },
    posts: {
      title: 'Escriba la respuesta que siempre da por teléfono.',
      text: 'Los tres artículos más nuevos aparecen aquí solos. Quite el blog si no puede añadir uno cada mes o dos.',
      where: { text: 'Escriba cada artículo en', path: 'src/data/blog/' },
      rowSize: 'small',
      rows: [
        {
          title: 'El título es la pregunta',
          description:
            'Use las palabras que se escriben en un buscador, nunca una broma que solo entiende usted.',
        },
        {
          title: 'La respuesta va primero',
          description: 'Quien lee se va en cuanto cree que no está aquí.',
        },
        {
          title: 'La fecha es honesta',
          description: 'Cámbiela solo cuando cambie el consejo, y firme con un nombre real.',
        },
      ],
    },
    homeTeam: {
      title: 'Muestre a quién verán los clientes.',
      text: 'Elija a dos o tres personas. La página del equipo muestra a las demás.',
      where: { text: 'Marque a una persona como «featured» en', path: 'src/data/team/' },
      rows: [
        {
          title: 'El nombre',
          description: 'El que usarán los clientes al preguntar.',
        },
        {
          title: 'El puesto',
          description: 'Qué hace esta persona por el cliente, en una o dos frases.',
        },
      ],
    },
    homePlaces: {
      title: 'Diga dónde encontrarle.',
      text: 'Esta área aparece cuando añade un lugar. Déjela fuera si no recibe a nadie.',
      where: { text: 'Añada un archivo por lugar en', path: 'src/data/locations/' },
      points: [
        {
          title: 'La dirección',
          description: 'Como está en el edificio, para que el mapa la encuentre.',
        },
        {
          title: 'El horario',
          description: 'Mucha gente entra solo para verlo. Téngalo siempre al día.',
        },
      ],
    },
    contact: {
      title: 'Pida solo lo que necesita para responder.',
      text: 'Tres campos bastan para un primer mensaje. Cada campo de más es otro motivo para dejarlo.',
      where: { text: 'Cambie los campos y los límites en', path: 'src/schemas/contact.ts' },
      form: {
        name: {
          label: 'Nombre',
          hint: 'La etiqueta va encima del campo y así nunca desaparece.',
        },
        email: {
          label: 'Correo',
          hint: 'Una pista dice por qué lo pide o qué escribir.',
          value: 'ana.example.com',
          error: 'Esto es un error: dice qué corregir. Añada una @, como nombre@example.com.',
        },
        message: {
          label: 'Mensaje',
          hint: 'Diga cuándo va a responder y cúmplalo.',
        },
        button: 'Ver el formulario real',
      },
    },
    closing: {
      title: 'Termine con una sola cosa que hacer.',
      text: 'Quien lee hasta aquí tiene interés. Diga qué deben contarle y ponga un solo botón, para que no haya que buscarlo.',
      where: { text: 'Decida qué hace el botón en', path: 'src/data/site-data.ts' },
      size: 'section',
      action: { label: 'Diga qué pasa después', href: '/contact/' },
    },
    footer: {
      text: 'Se baja hasta el final para encontrar lo que faltaba: una dirección, una página legal, un camino de vuelta.',
      where: { text: 'Cambie los enlaces en', path: 'src/data/navigation.ts' },
    },
    address: 'Su calle y ciudad, o nada si trabaja en línea.',
    notice:
      'SiteTemplate es gratuita y de código abierto. El botón de arriba muestra esta página ya rellenada.',
  },
});
