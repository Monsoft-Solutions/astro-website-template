import type { DeepPartial, Translations } from './types';

/** Keeps “Lo grande” together, so the sentence starts on one line. */
const nbsp = '\u{A0}';

const es: DeepPartial<Translations> = {
  nav: {
    home: 'Inicio',
    pricing: 'Precios',
    caseStudies: 'Trabajos',
    blog: 'Blog',
    about: 'Nosotros',
    faq: 'Preguntas',
    contact: 'Contacto',
    search: 'Buscar',
    team: 'Equipo',
    careers: 'Empleo',
    changelog: 'Novedades',
    services: 'Servicios',
    locations: 'Sedes',
  },
  actions: {
    book: 'Pedir una cita',
    quote: 'Pedir presupuesto',
    start: 'Comenzar ahora',
    demo: 'Solicitar una demo',
    contact: 'Contáctenos',
  },
  actionBar: {
    book: 'Reservar',
    quote: 'Presupuesto',
    start: 'Comenzar',
    demo: 'Demo',
    contact: 'Contacto',
    call: 'Llamar',
    message: 'Mensaje',
  },
  footer: {
    note: 'Abierto de lunes a sábado, de ocho de la mañana a seis de la tarde.',
    site: 'Sitio',
    more: 'Más',
    visit: 'Visítenos',
    notice: 'Este taller de bicis es un ejemplo. No es un negocio real.',
    legal: 'Legal',
    privacy: 'Política de privacidad',
    terms: 'Términos del servicio',
    allRightsReserved: 'Todos los derechos reservados.',
    builtBy: 'Sitio web por',
  },
  quote: (text) => `«${text}»`,
  blog: {
    pagination: {
      prev: 'Anterior',
      next: 'Siguiente',
      pageOf: (current, last) => `Página ${current} de ${last}`,
    },
    related: 'Siga leyendo.',
    share: 'Compartir',
    copyLink: 'Copiar enlace',
    writtenBy: 'Escrito por',
    subjects: 'Más sobre',
    copied: '¡Copiado!',
    tableOfContents: 'En esta página',
    postsBy: (name) => `Lo que ha escrito ${name}.`,
    loadingMore: 'Cargando más artículos…',
    authors: 'Autores',
    categories: 'Categorías',
    tags: 'Etiquetas',
    rss: 'RSS',
    pageSuffix: (n) => `(Página ${n})`,
    minRead: (n) => `${n} min de lectura`,
    updatedOn: (date) => `Actualizado el ${date}`,
    by: 'Por',
    reviewedBy: 'Revisado por',
    postsReviewedBy: (name) => `Lo que ha revisado ${name}.`,
    shareOnX: 'Compartir en X',
    shareOnLinkedIn: 'Compartir en LinkedIn',
    shareOnFacebook: 'Compartir en Facebook',
    postCountSingular: 'artículo',
    postCountPlural: 'artículos',
    reviewedCount: (n) => `${n} ${n === 1 ? 'revisado' : 'revisados'}`,
  },
  forms: {
    optional: '(opcional)',
    honeypot: 'Deje este campo vacío',
    noScript:
      'JavaScript está desactivado en su navegador, así que esta página no puede mostrar si el formulario se envió.',
    noScriptEmail: 'Si no recibe respuesta, escríbanos a',
    fieldErrors: {
      required: 'Este campo es obligatorio.',
      email: 'Escriba un correo válido, como nombre@example.com.',
      tooShort: (min) => `Escriba al menos ${min} caracteres.`,
      tooLong: (max) => `Escriba ${max} caracteres como máximo.`,
      invalid: 'Revise este campo.',
    },
    success: 'Gracias. Su mensaje está en camino y le responderemos por correo.',
    error: 'Su mensaje no se envió.',
    reasons: {
      validation: 'Revise sus respuestas y envíelo otra vez.',
      captcha:
        'No pudimos comprobar que usted es una persona. Recargue la página y pruebe otra vez.',
      send: 'La culpa es nuestra, no suya. Escríbanos por correo.',
      server:
        'Algo falló de nuestro lado. Pruebe otra vez en unos minutos o escríbanos por correo.',
    },
  },
  consent: {
    title: 'Usamos cookies',
    description:
      'Usamos cookies de análisis para entender cómo usa nuestro sitio y mejorar su experiencia. Consulte nuestra',
    privacyLinkLabel: 'Política de privacidad',
    accept: 'Aceptar',
    decline: 'Rechazar',
    settings: 'Configuración de cookies',
  },
  social: {
    twitter: 'Twitter',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    website: 'Sitio web',
    email: 'Correo',
  },
  auth: {
    menu: 'Menú',
    close: 'Cerrar',
    skipToContent: 'Saltar al contenido',
  },
  a11y: {
    mainNavigation: 'Navegación principal',
    mobileNavigation: 'Navegación móvil',
    languageSwitcher: 'Idioma',
    breadcrumb: 'Ruta de navegación',
    pagination: 'Paginación',
    blogSections: 'Secciones del blog',
    callUs: (phone) => `Llamar al ${phone}`,
    quickActions: 'Contacto rápido',
    newTab: '(se abre en una pestaña nueva)',
  },
  pages: {
    home: {
      features: {
        heading: 'Conozca el precio y el plazo antes de irse.',
        note: 'Revisamos la bici con usted en el mostrador. Son cinco minutos y no cuesta nada.',
        items: [
          {
            title: 'Reparación en el día',
            description: 'Entra antes de las diez y sale a las seis. Lo grande tarda dos días.',
          },
          {
            title: 'Un precio por escrito',
            description: 'Piezas y trabajo juntos. Preguntamos antes de añadir algo.',
          },
          {
            title: 'Una bici prestada',
            description: 'Llévese una de las nuestras si la suya se queda a dormir.',
          },
          {
            title: 'Todas las marcas',
            description: 'No importa dónde la compró.',
          },
          {
            title: 'Bicis eléctricas',
            description: 'Probamos aquí la batería, el motor y los cables.',
          },
          {
            title: 'Tres meses de garantía',
            description: 'Si falla la misma pieza, la reparamos otra vez gratis.',
          },
        ],
      },
      services: {
        heading: `Lo pequeño, mientras espera. Lo${nbsp}grande, esta tarde.`,
        note: '¿No sabe cuál necesita? Traiga la bici y se lo decimos.',
        all: 'Ver todos los servicios',
      },
      caseStudies: {
        heading: 'Bicis que volvieron a la vida.',
        all: 'Ver todos los trabajos',
        read: 'Leer la historia completa',
        steps: { before: 'Antes', work: 'El trabajo', after: 'Después' },
      },
      testimonials: { heading: 'Testimonios' },
      pricing: { heading: 'El precio del cartel es el precio que paga.' },
      questions: {
        heading: 'Lo que nos preguntan antes de traer la bici.',
        note: '¿Tiene otra duda? Escríbanos y le respondemos el mismo día.',
        all: 'Ver todas las preguntas',
      },
      posts: {
        heading: 'Que su bici tarde más en volver al taller.',
        note: 'Respuestas cortas del taller, escritas por quienes hacen las reparaciones.',
        all: 'Leer todos los artículos',
      },
      team: { heading: 'Conozca a quienes arreglan su bici.', all: 'Ver todo el equipo' },
      locations: { heading: 'Venga sin llamar antes.', all: 'Ver todas las sedes' },
      contact: {
        heading: 'Cuéntenos qué le pasa a la bici, con sus palabras.',
        note: 'Respondemos el mismo día, de lunes a sábado. Si es urgente, venga directamente.',
      },
      seePricing: 'Ver precios',
      seeIncluded: 'Ver qué incluye cada uno',
    },
    about: {
      heading: 'Preferimos repararla antes que venderle otra.',
      intro: (siteName) =>
        `${siteName} es un pequeño taller de bicis: dos mecánicos, cuatro soportes y una pared de herramientas, abierto a cualquiera que pedalee.`,
      story: {
        heading: 'Todo empezó con bicis que nadie quería reparar.',
        steps: [
          {
            name: 'Al principio',
            text: 'En nuestra calle se tiraban buenas bicis por culpa de una sola pieza. Jane las recogía y las reparaba.',
          },
          {
            name: 'Luego',
            text: 'Pronto la mitad de las bicis de la puerta tenían motor. John era electricista, así que abrió uno para ver cómo funcionaba.',
          },
          {
            name: 'Hoy',
            text: 'Casi todas siguen necesitando solo una hora y a alguien con paciencia. Buscamos esa hora antes de hablar de una bici nueva.',
          },
        ],
      },
      ourValues: 'Usted ve el trabajo y usted decide.',
      valuesNote: 'Hay cuatro reglas colgadas sobre las herramientas. Exíjanos que las cumplamos.',
      values: [
        {
          title: 'Se lo enseñamos',
          desc: 'Usted ve la pieza gastada antes de que la cambiemos, y puede quedársela.',
        },
        {
          title: 'Decimos que no',
          desc: 'Si la reparación cuesta más de lo que vale la bici, se lo decimos antes de que pague.',
        },
        {
          title: 'Lo escribimos',
          desc: 'El precio, las piezas y el día en que estará lista, en una sola hoja.',
        },
        {
          title: 'Enseñamos',
          desc: 'Pregunte cómo hacerlo en casa. Se lo mostramos en el soporte.',
        },
      ],
      closing: {
        heading: 'Venga a ver el taller.',
        note: 'Puede pasar a mirar sin cita. Traiga también la bici, si algo no va bien.',
      },
    },
    contact: {
      heading: 'Cuéntenos qué le pasa a la bici.',
      description: (siteName) =>
        `Cuente a ${siteName} qué le pasa a su bici. Respondemos el mismo día, de lunes a sábado.`,
      intro: 'Respondemos el mismo día, de lunes a sábado. Si es urgente, venga directamente.',
      email: 'Correo',
      phone: 'Teléfono',
      address: 'Dirección',
      name: 'Nombre',
      nameHint: 'Para saber por quién preguntar.',
      nameRequired: 'Escriba su nombre.',
      emailHint: 'Solo lo usamos para responderle.',
      emailRequired: 'Escriba su correo, como nombre@example.com.',
      message: 'Mensaje',
      messageHint: 'Un ruido, un temblor, una pieza rota. Con sus palabras está bien.',
      sendMessage: 'Envíenos un mensaje',
      sendButton: 'Enviar mensaje',
    },
    faq: {
      heading: 'Lo que nos preguntan antes de venir.',
      description: (siteName) =>
        `Citas, bicis eléctricas, precios y garantía: lo que se pregunta a ${siteName} antes de venir.`,
      intro: 'Respuestas cortas, las mismas que le damos en el mostrador.',
      cantFind: '¿Falta su pregunta? Háganosla y añadiremos aquí la respuesta.',
      generalCategory: 'General',
      getInTouch: 'Póngase en contacto',
    },
    pricing: {
      heading: `Cuánto cuesta cada reparación y${nbsp}qué incluye.`,
      subheading:
        'El trabajo está incluido. Las piezas van aparte y le enseñamos el costo antes de pedirlas.',
      needCustom: '¿No sabe qué necesita su bici?',
      customDescription: 'Tráigala. Revisarla con usted lleva cinco minutos y no cuesta nada.',
      talkToSales: 'Consúltenos',
      featureComparison: 'Las diferencias, de un vistazo.',
      comparisonNote:
        '¿Tiene dudas? Empiece por el más pequeño. Le preguntamos antes de hacer más.',
      feature: 'Qué esperar',
      questions: 'Lo que nos preguntan sobre el precio.',
    },
    search: {
      heading: '¿Qué está buscando?',
      description:
        'Busque en todas las páginas y artículos sobre reparaciones, precios y cuidado de la bici.',
      intro: 'Con una o dos palabras basta. Los resultados aparecen mientras teclea.',
      nothing: 'Pruebe con una palabra más corta, o pregúntenos y le respondemos el mismo día.',
      askUs: 'Escríbanos',
      unavailable:
        'La búsqueda no está disponible en este momento. Inténtelo de nuevo en unos minutos.',
      noScript: 'La búsqueda necesita JavaScript. Actívelo en su navegador y recargue esta página.',
    },
    privacy: {
      heading: 'Política de privacidad',
      description: (siteName) =>
        `Cómo ${siteName} recopila, usa y protege sus datos personales, y las opciones que tiene.`,
      lastUpdated: (date) => `Última actualización: ${date}`,
    },
    terms: {
      heading: 'Términos del servicio',
      description: (siteName) =>
        `Los términos y condiciones que rigen el uso del sitio web y los servicios de ${siteName}.`,
      lastUpdated: (date) => `Última actualización: ${date}`,
    },
    notFound: {
      title: 'Página no encontrada',
      description: 'La página que busca no existe.',
      pageNotFound: 'Esta página no está aquí.',
      copy: 'Puede que se haya movido, o que la dirección tenga un error.',
      backHome: 'Ir a la portada',
      search: 'Buscar en el sitio',
    },
    serverError: {
      title: 'Error del servidor',
      description: 'Algo salió mal en nuestro lado. Por favor, intente de nuevo en un momento.',
      heading: 'Algo ha fallado de nuestro lado.',
      copy: 'Usted no ha hecho nada mal. Espere un minuto y pruebe otra vez, o escríbanos si sigue pasando.',
      backHome: 'Ir a la portada',
      contactSupport: 'Escríbanos',
    },
    changelog: {
      heading: 'Novedades del taller.',
      description: (siteName) =>
        `Horarios, herramientas y servicios nuevos en el taller ${siteName}, primero lo más reciente.`,
      note: 'Escribimos aquí cuando algo cambia para usted, y solo entonces.',
      empty: 'Aún no hay novedades.',
      breaking: 'Cambio incompatible',
      types: {
        added: 'Añadido',
        changed: 'Cambiado',
        fixed: 'Corregido',
        removed: 'Eliminado',
        deprecated: 'Obsoleto',
        security: 'Seguridad',
      },
    },
    team: {
      heading: 'Las personas que cuidarán su bici.',
      description: (siteName) =>
        `Conozca a los mecánicos de ${siteName}: quiénes son y qué reparan mejor.`,
      note: 'Pregunte por cualquiera de ellos. Si alguien no está, un compañero conoce su bici.',
      empty: 'Aún no hay miembros del equipo.',
    },
    careers: {
      heading: 'Repare bicis con nosotros y llegue a casa a cenar.',
      description: (siteName) =>
        `Puestos abiertos en el taller ${siteName}, con el horario y el sueldo por escrito.`,
      openRoles: 'En qué necesitamos ayuda ahora.',
      openRolesNote: 'Respondemos a todas las personas que escriben, también cuando es un no.',
      empty: 'Ahora mismo no tenemos puestos abiertos.',
      dontSeeRole: '¿No hay un puesto para usted? Escríbanos igual.',
      alwaysInterested:
        'Es difícil encontrar buenos mecánicos. Escríbanos y cuéntenos qué le gusta reparar.',
      reachOut: 'Escríbanos',
      facts: {
        heading: 'El puesto, en pocas líneas.',
        team: 'Equipo',
        place: 'Lugar',
        contract: 'Contrato',
        pay: 'Sueldo',
      },
      whatYoullDo: 'Qué hará durante la semana.',
      whatWereLooking: 'A quién buscamos.',
      moreAboutRole: 'Qué más conviene saber.',
      applyForRole: 'Postularme a este puesto',
      applyClosing: {
        heading: '¿Es para usted?',
        note: 'Cuéntenos qué bicis ha reparado. Bastan unas líneas.',
      },
      remote: 'Remoto',
      employmentTypes: {
        FULL_TIME: 'Tiempo completo',
        PART_TIME: 'Medio tiempo',
        CONTRACTOR: 'Contratista',
        TEMPORARY: 'Temporal',
        INTERN: 'Pasantía',
        VOLUNTEER: 'Voluntariado',
        PER_DIEM: 'Por día',
        OTHER: 'Otro',
      },
      salaryUnits: { HOUR: 'hora', DAY: 'día', WEEK: 'semana', MONTH: 'mes', YEAR: 'año' },
      salaryFrom: (amount) => `Desde ${amount}`,
    },
    caseStudies: {
      heading: 'Bicis que volvieron a la vida.',
      description: (siteName) =>
        `Reparaciones de ${siteName}, contadas del primer problema al primer paseo de vuelta.`,
      empty: 'Aún no se han publicado historias.',
      closing: '¿Su bici necesita una segunda opinión?',
    },
    services: {
      heading: `Todo lo que reparamos y${nbsp}cuánto cuesta.`,
      description: (siteName) =>
        `Qué repara ${siteName}, qué incluye cada servicio y cuánto cuesta.`,
      empty: 'Aún no se han publicado servicios.',
      included: 'Qué recibe.',
      price: 'Precio',
      priceFrom: (price) => `Desde ${price}`,
      area: 'Zona de servicio',
      availableAt: 'Dónde lo ofrecemos',
      others: '¿No es lo que busca?',
      closing: '¿Es lo que necesita su bici?',
      ctaDescription: 'Cuéntenos qué le pasa a la bici y cuándo puede traerla.',
    },
    locations: {
      heading: 'Encuentre el taller más cercano.',
      description: (siteName) =>
        `Encuentre la sede de ${siteName} más cercana: dirección, horario, teléfono y cómo llegar.`,
      empty: 'Aún no se han publicado sedes.',
      visit: 'Dónde estamos y cuándo abrimos.',
      hours: 'Horario',
      closed: 'Cerrado',
      directions: 'Cómo llegar',
      services: 'Qué hacemos aquí.',
      others: '¿Le queda otra más cerca?',
    },
    blogIndex: {
      heading: 'Lo que nos preguntan en el mostrador, respondido.',
      description: (siteName) =>
        `Respuestas cortas sobre el cuidado de la bici, escritas por los mecánicos de ${siteName}.`,
      pageDescription: (siteName, page) =>
        `Artículos anteriores sobre el cuidado de la bici, del taller ${siteName}. Esta es la página ${page}.`,
    },
    blogCategory: {
      heading: (cat) => `Categoría: ${cat}`,
      intro: 'Todos los artículos sobre este tema, los más nuevos primero.',
      description: (cat, siteName) =>
        `Todos los artículos de ${siteName} en la categoría "${cat}", del más reciente al más antiguo.`,
    },
    blogTag: {
      heading: (tag) => `Etiqueta: #${tag}`,
      intro: 'Todos los artículos con esta etiqueta, los más nuevos primero.',
      description: (tag, siteName) =>
        `Todos los artículos de ${siteName} con la etiqueta #${tag}, del más reciente al más antiguo.`,
    },
    blogAuthors: {
      heading: 'Las personas detrás de las respuestas.',
      description: (siteName) =>
        `Conozca a los autores que escriben para ${siteName} y explore los artículos que ha publicado cada uno.`,
      meet: (siteName) => `Quienes escriben aquí también reparan bicis en ${siteName}.`,
    },
    blogCategories: {
      heading: 'Elija un tema.',
      description: (siteName) =>
        `Explore los artículos de ${siteName} por categoría y encuentre guías y novedades sobre lo que necesita.`,
      browse: 'Cada artículo pertenece a uno. Empiece por el más cercano a su problema.',
    },
    blogTags: {
      heading: 'Búsquelo por palabra.',
      description: (siteName) =>
        `Explore todas las etiquetas del blog de ${siteName} y vaya directamente a los artículos relacionados.`,
      browse: 'Una etiqueta reúne los artículos que hablan de lo mismo.',
    },
  },
};

export default es;
