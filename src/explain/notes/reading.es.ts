import type { ReadingNotes } from './reading';

const nbsp = '\u{A0}';
const writeArticles = { text: 'Escriba cada artículo en', path: 'src/data/blog/' };
const legalText = { text: 'Cámbielo en', path: 'src/data/legal-content.ts' };
const words = { text: 'Cambie las palabras en', path: 'src/i18n/es.ts' };

export default {
  blogTitle: 'Reúna las respuestas que da cada semana.',
  blogIntro: {
    lead: 'Esta página muestra todos los artículos. Atrae a gente que aún no le conoce. Quítela si nadie va a escribir.',
    where: { text: 'Active o quite el blog en', path: 'src/data/site-data.ts' },
  },
  blogList: {
    under: 'h1',
    rowSize: 'small',
    text: 'El artículo más nuevo va primero, nueve por página. Cada archivo que añada aparece aquí solo.',
    where: writeArticles,
    rows: [
      {
        title: 'El título hace la pregunta',
        description:
          'También es la línea que se ve en los buscadores: use las palabras de la gente.',
      },
      {
        title: 'La frase da la respuesta',
        description: 'No obligue a hacer clic para saberla. Quien quiera más, entrará.',
      },
      {
        title: 'La foto enseña algo',
        description: 'Ponga una solo si ayuda a entender. Sin foto, la lista se ve así.',
      },
    ],
  },
  categoryTitle: 'Dé a cada tema su propia página.',
  categoryIntro: {
    lead: 'Se crea sola con la categoría que usted pone en cada artículo. Bastan tres o cuatro temas amplios.',
    where: { text: 'Ponga la categoría en', path: 'src/data/blog/' },
  },
  categoriesTitle: 'Tenga una lista corta de temas.',
  categoriesIntro: {
    lead: 'Es más fácil decidir entre cuatro nombres que entre doce. Use palabras que conozca un cliente y ponga cada artículo en un solo tema.',
    where: { text: 'Ponga la categoría en', path: 'src/data/blog/' },
  },
  tagTitle: 'Junte lo que va junto.',
  tagIntro: {
    lead: 'Esta página muestra los artículos que comparten una etiqueta. Con un solo artículo no ayuda a nadie.',
    where: { text: 'Ponga las etiquetas en', path: 'src/data/blog/' },
  },
  tagsTitle: 'Use una etiqueta solo si se repite.',
  tagsIntro: {
    lead: 'Son para lo pequeño: una pieza, una herramienta, una estación. Añada una cuando la pida un segundo artículo.',
    where: { text: 'Ponga las etiquetas en', path: 'src/data/blog/' },
  },
  authorsTitle: 'Diga quién da el consejo.',
  authorsIntro: {
    lead: 'Un nombre y un oficio dan más confianza que «el equipo». Cada persona aparece aquí cuando ha escrito o revisado un artículo.',
    where: { text: 'Añada un archivo por persona en', path: 'src/data/authors/' },
  },
  authorTitle: 'Muestre por qué esta persona sabe.',
  authorIntro: {
    lead: 'Bastan dos frases: qué hace y desde cuándo. Use una foto real. Sus artículos salen después, solos.',
    where: { text: 'Cambie el perfil en', path: 'src/data/authors/' },
  },
  authorWritten: {
    size: 'section',
    title: 'Deje hablar a los artículos.',
    text: 'Todo lo que firmó esta persona, lo más nuevo primero. La lista se completa sola.',
    where: { text: 'Ponga «author» en', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'Firme lo que sabe',
        description: 'Ponga a quien dio la respuesta, no a quien dirige el negocio.',
      },
    ],
  },
  authorReviewed: {
    size: 'section',
    title: 'Diga quién revisó el consejo.',
    text: 'Úselo cuando otra persona leyó el artículo antes de publicarlo.',
    where: { text: 'Ponga «reviewedBy» en', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'Otro par de ojos',
        description: 'Importa más donde un error cuesta dinero o salud.',
      },
    ],
  },
  articleTitle: 'Ponga la pregunta en el título.',
  articleByline: {
    lead: 'Respóndala en las dos primeras frases. Luego firme con un nombre y una fecha reales.',
    where: writeArticles,
  },
  relatedPosts: {
    size: 'section',
    title: 'Ofrezca lo siguiente que leer.',
    text: 'Aquí salen solos hasta tres artículos. Si no tienen nada en común, esta área no aparece.',
    where: { text: 'Ponga la categoría y las etiquetas en', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'La misma categoría',
        description: 'Cuenta como dos etiquetas. Por eso van mejor pocos temas amplios que muchos.',
      },
      {
        title: 'Las mismas etiquetas',
        description: 'Cada una que comparten sube el artículo en la lista.',
      },
    ],
  },
  searchTitle: 'Ayude a quien ya sabe lo que quiere.',
  searchIntro: {
    lead: 'El buscador lee solo todas las páginas y artículos. Quítelo si tiene menos de diez páginas: un menú es más rápido.',
    where: { text: 'Active o quite el buscador en', path: 'src/data/site-data.ts' },
  },
  privacyTitle: 'Diga qué hace con los datos de la gente.',
  privacyIntro: {
    lead: 'Casi todos los países piden esta página. El texto de abajo es un punto de partida, no un consejo legal: que lo lea antes un abogado.',
    where: legalText,
  },
  termsTitle: 'Escriba las reglas antes de necesitarlas.',
  termsIntro: {
    lead: 'Diga qué promete y qué no. El texto de abajo es un punto de partida: que lo lea antes un abogado.',
    where: legalText,
  },
  notFoundTitle: `Diga qué ha pasado y${nbsp}muestre cómo volver.`,
  notFoundIntro: {
    lead: 'Se llega aquí por un enlace viejo o un error al escribir. Basta una frase, con un botón a la portada y un enlace al buscador.',
    where: words,
    action: { label: 'Ir a la portada', href: '/' },
    more: { label: 'Buscar en el sitio', href: '/search/', feature: 'search' },
  },
  serverErrorTitle: 'Asuma el fallo y diga qué hacer ahora.',
  serverErrorIntro: {
    lead: 'Esta página solo aparece cuando falla el propio sitio. Nadie debería pensar que fue culpa suya.',
    where: words,
    action: { label: 'Ir a la portada', href: '/' },
    more: { label: 'Escríbanos', href: '/contact/' },
  },
} satisfies ReadingNotes;
