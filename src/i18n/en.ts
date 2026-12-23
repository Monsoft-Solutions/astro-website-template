import type { Translations } from './types';

const nbsp = '\u{A0}';

const en: Translations = {
  nav: {
    home: 'Home',
    pricing: 'Pricing',
    caseStudies: 'Work',
    blog: 'Blog',
    about: 'About',
    faq: 'Questions',
    contact: 'Contact',
    search: 'Search',
    team: 'Team',
    careers: 'Careers',
    changelog: 'What is new',
    services: 'Services',
    locations: 'Locations',
  },
  actions: {
    book: 'Book a repair',
    quote: 'Get a quote',
    start: 'Get started',
    demo: 'Request a demo',
    contact: 'Get in touch',
  },
  actionBar: {
    book: 'Book',
    quote: 'Get a quote',
    start: 'Start',
    demo: 'Demo',
    contact: 'Contact',
    call: 'Call',
    message: 'Message',
  },
  footer: {
    note: 'Open Monday to Saturday, from eight in the morning to six in the evening.',
    site: 'Site',
    more: 'More',
    visit: 'Visit',
    notice: 'This bike workshop is an example. It is not a real business.',
    legal: 'Legal',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    allRightsReserved: 'All rights reserved.',
    builtBy: 'Website by',
  },
  quote: (text) => `“${text}”`,
  blog: {
    pagination: {
      prev: 'Previous',
      next: 'Next',
      pageOf: (current, last) => `Page ${current} of ${last}`,
    },
    related: 'Keep reading.',
    share: 'Share it',
    copyLink: 'Copy link',
    writtenBy: 'Written by',
    subjects: 'More about',
    copied: 'Copied!',
    tableOfContents: 'On this page',
    postsBy: (name) => `What ${name} has written.`,
    loadingMore: 'Loading more articles…',
    authors: 'Authors',
    categories: 'Categories',
    tags: 'Tags',
    rss: 'RSS',
    pageSuffix: (n) => `(Page ${n})`,
    minRead: (n) => `${n} min read`,
    updatedOn: (date) => `Updated ${date}`,
    by: 'By',
    reviewedBy: 'Reviewed by',
    postsReviewedBy: (name) => `What ${name} has checked.`,
    shareOnX: 'Share on X',
    shareOnLinkedIn: 'Share on LinkedIn',
    shareOnFacebook: 'Share on Facebook',
    postCountSingular: 'article',
    postCountPlural: 'articles',
    reviewedCount: (n) => `${n} reviewed`,
  },
  forms: {
    optional: '(optional)',
    honeypot: 'Leave this field empty',
    noScript:
      'JavaScript is off in your browser, so this page cannot show whether the form was sent.',
    noScriptEmail: 'If you do not hear back from us, write to',
    fieldErrors: {
      required: 'This field is required.',
      email: 'Enter a valid email address, like name@example.com.',
      tooShort: (min) => `Write at least ${min} characters.`,
      tooLong: (max) => `Enter no more than ${max} characters.`,
      invalid: 'Check this field.',
    },
    success: 'Thank you. Your message is on its way, and we will reply by email.',
    error: 'Your message was not sent.',
    reasons: {
      validation: 'Check your answers below and send it again.',
      captcha: 'We could not check that you are a person. Reload the page and try again.',
      send: 'The fault is ours, not yours. Write to us by email instead.',
      server: 'Something broke on our side. Try again in a few minutes, or write to us by email.',
    },
  },
  consent: {
    title: 'We use cookies',
    description:
      'We use analytics cookies to understand how you use our site and improve your experience. See our',
    privacyLinkLabel: 'Privacy Policy',
    accept: 'Accept',
    decline: 'Decline',
    settings: 'Cookie settings',
  },
  social: {
    twitter: 'Twitter',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    website: 'Website',
    email: 'Email',
  },
  auth: {
    menu: 'Menu',
    close: 'Close',
    skipToContent: 'Skip to content',
  },
  a11y: {
    mainNavigation: 'Main navigation',
    mobileNavigation: 'Mobile navigation',
    languageSwitcher: 'Language',
    breadcrumb: 'Breadcrumb',
    pagination: 'Pagination',
    blogSections: 'Blog sections',
    callUs: (phone) => `Call ${phone}`,
    quickActions: 'Quick contact',
    newTab: '(opens in a new tab)',
  },
  pages: {
    home: {
      features: {
        heading: 'Know the price and the time before you leave.',
        note: 'We look at the bike with you at the counter. It takes five minutes and costs nothing.',
        items: [
          {
            title: 'Same-day repairs',
            description: 'In before ten, ready by six. Large jobs take two days.',
          },
          {
            title: 'One written price',
            description: 'Parts and labor together. We ask before we add anything.',
          },
          {
            title: 'A bike to borrow',
            description: 'Take one of ours if your repair stays overnight.',
          },
          {
            title: 'Every brand',
            description: 'It does not matter where you bought it.',
          },
          {
            title: 'Electric bikes',
            description: 'We test the battery, the motor and the wiring here.',
          },
          {
            title: 'Three-month promise',
            description: 'If the same part fails, we fix it again for free.',
          },
        ],
      },
      services: {
        heading: `Small jobs while you${nbsp}wait, big${nbsp}ones by tonight.`,
        note: 'Not sure which one you need? Bring the bike and we will tell you.',
        all: 'See every service',
      },
      caseStudies: {
        heading: 'Bikes that came back to life.',
        all: 'See all our work',
        read: 'Read the whole story',
        steps: { before: 'Before', work: 'The work', after: 'After' },
      },
      testimonials: { heading: 'Testimonials' },
      pricing: { heading: 'The price on the board is the price you pay.' },
      questions: {
        heading: 'What people ask before they bring a bike in.',
        note: 'Something else on your mind? Write to us and we will answer the same day.',
        all: 'See every question',
      },
      posts: {
        heading: 'Keep your bike out of our shop for longer.',
        note: 'Short answers from the workshop, written by the people who do the repairs.',
        all: 'Read all articles',
      },
      team: { heading: 'Meet the people who will fix your bike.', all: 'See the whole team' },
      locations: { heading: 'Come in without calling first.', all: 'See every location' },
      contact: {
        heading: 'Tell us what the bike is doing, in your words.',
        note: 'We answer the same day, Monday to Saturday. For anything urgent, just come in.',
      },
      seePricing: 'See prices',
      seeIncluded: 'See what each one includes',
    },
    about: {
      heading: 'We would rather repair it than sell you a new one.',
      intro: (siteName) =>
        `${siteName} is a small bike workshop: two mechanics, four stands and a wall of tools, open to anyone who rides.`,
      story: {
        heading: 'It began with bikes nobody wanted to repair.',
        steps: [
          {
            name: 'At first',
            text: 'In our street, good bikes were being thrown away for the sake of one part. Jane took them in and repaired them.',
          },
          {
            name: 'Then',
            text: 'Soon half of the bikes at the door had a motor. John was an electrician, so he opened one to see how it worked.',
          },
          {
            name: 'Today',
            text: 'Most bikes still need only an hour and someone patient. We look for that hour before we talk about a new one.',
          },
        ],
      },
      ourValues: 'You see the work, and you decide.',
      valuesNote: 'Four rules hang above the tools. Hold us to them.',
      values: [
        {
          title: 'We show you',
          desc: 'You see the worn part before we replace it, and you can keep it.',
        },
        {
          title: 'We say no',
          desc: 'If a repair costs more than the bike is worth, we tell you before you pay.',
        },
        {
          title: 'We write it down',
          desc: 'The price, the parts and the day it is ready, on one sheet of paper.',
        },
        {
          title: 'We teach',
          desc: 'Ask how to do it yourself. We will show you at the stand.',
        },
      ],
      closing: {
        heading: 'Come and see the workshop.',
        note: 'You can look around without an appointment. Bring the bike too, if something is wrong with it.',
      },
    },
    contact: {
      heading: 'Tell us what the bike is doing.',
      description: (siteName) =>
        `Tell ${siteName} what your bike is doing. We answer the same day, Monday to Saturday.`,
      intro: 'We answer the same day, Monday to Saturday. For anything urgent, just come in.',
      email: 'Email',
      phone: 'Phone',
      address: 'Address',
      name: 'Name',
      nameHint: 'So we know who to ask for.',
      nameRequired: 'Enter your name.',
      emailHint: 'We only use it to reply to you.',
      emailRequired: 'Enter your email, like name@example.com.',
      message: 'Message',
      messageHint: 'A noise, a wobble, a part that broke. Your own words are fine.',
      sendMessage: 'Send a message',
      sendButton: 'Send message',
    },
    faq: {
      heading: 'Questions people ask before they come in.',
      description: (siteName) =>
        `Appointments, electric bikes, prices and guarantees: what people ask ${siteName} before they come in.`,
      intro: 'Short answers, the same ones you get at the counter.',
      cantFind: 'Is your question missing? Ask us, and we will add the answer here.',
      generalCategory: 'General',
      getInTouch: 'Get in touch',
    },
    pricing: {
      heading: `What each repair${nbsp}costs, and${nbsp}what is in it.`,
      subheading:
        'Labor is included. Parts are extra, and we show you the cost before we order them.',
      needCustom: 'Not sure what your bike needs?',
      customDescription:
        'Bring it in. Looking at it with you takes five minutes and costs nothing.',
      talkToSales: 'Ask us',
      featureComparison: 'The differences, side by side.',
      comparisonNote: 'Not sure? Start with the smaller one. We ask before we do more.',
      feature: 'What to expect',
      questions: 'What people ask about the price.',
    },
    search: {
      heading: 'What are you looking for?',
      description:
        'Search every page and article about repairs, prices and bike care on this website.',
      intro: 'One or two words are enough. Results appear while you type.',
      nothing: 'Try one shorter word, or ask us and we will answer the same day.',
      askUs: 'Write to us',
      unavailable: 'Search is not available right now. Please try again in a few minutes.',
      noScript: 'Search needs JavaScript. Turn it on in your browser and reload this page.',
    },
    privacy: {
      heading: 'Privacy Policy',
      description: (siteName) =>
        `How ${siteName} collects, uses and protects your personal data, and the choices you have.`,
      lastUpdated: (date) => `Last updated: ${date}`,
    },
    terms: {
      heading: 'Terms of Service',
      description: (siteName) =>
        `The terms and conditions that govern your use of the ${siteName} website and services.`,
      lastUpdated: (date) => `Last updated: ${date}`,
    },
    notFound: {
      title: 'Page Not Found',
      description: "The page you're looking for doesn't exist.",
      pageNotFound: 'This page is not here.',
      copy: 'It may have moved, or the address may have a typing mistake.',
      backHome: 'Go to the homepage',
      search: 'Search the site',
    },
    serverError: {
      title: 'Server error',
      description: 'Something went wrong on our side. Please try again in a moment.',
      heading: 'Something broke on our side.',
      copy: 'You did nothing wrong. Wait a minute and try again, or write to us if it keeps happening.',
      backHome: 'Go to the homepage',
      contactSupport: 'Write to us',
    },
    changelog: {
      heading: 'What is new at the workshop.',
      description: (siteName) =>
        `New opening hours, tools and services at the ${siteName} workshop, newest first.`,
      note: 'We write here when something changes for you, and only then.',
      empty: 'Nothing new yet.',
      breaking: 'Breaking',
      types: {
        added: 'Added',
        changed: 'Changed',
        fixed: 'Fixed',
        removed: 'Removed',
        deprecated: 'Deprecated',
        security: 'Security',
      },
    },
    team: {
      heading: 'The people who will hold your bike.',
      description: (siteName) =>
        `Meet the mechanics of ${siteName}: who they are, and which repairs they do best.`,
      note: 'Ask for any of them by name. If someone is out, a colleague knows your bike.',
      empty: 'No team members yet.',
    },
    careers: {
      heading: 'Repair bikes with us and be home for dinner.',
      description: (siteName) =>
        `Open jobs at the ${siteName} workshop, with the hours and the pay written down.`,
      openRoles: 'What we need help with now.',
      openRolesNote: 'We answer everyone who writes, also when the answer is no.',
      empty: 'We have no open jobs right now.',
      dontSeeRole: 'No job here for you? Write to us anyway.',
      alwaysInterested:
        'Good mechanics are hard to find. Write to us and tell us what you like to repair.',
      reachOut: 'Write to us',
      facts: {
        heading: 'The job in short.',
        team: 'Team',
        place: 'Place',
        contract: 'Contract',
        pay: 'Pay',
      },
      whatYoullDo: 'What you will do all week.',
      whatWereLooking: 'Who we are looking for.',
      moreAboutRole: 'What else you should know.',
      applyForRole: 'Apply for this job',
      applyClosing: {
        heading: 'Is this you?',
        note: 'Tell us which bikes you have repaired. A few lines are enough.',
      },
      remote: 'Remote',
      employmentTypes: {
        FULL_TIME: 'Full-time',
        PART_TIME: 'Part-time',
        CONTRACTOR: 'Contract',
        TEMPORARY: 'Temporary',
        INTERN: 'Internship',
        VOLUNTEER: 'Volunteer',
        PER_DIEM: 'Per diem',
        OTHER: 'Other',
      },
      salaryUnits: { HOUR: 'hour', DAY: 'day', WEEK: 'week', MONTH: 'month', YEAR: 'year' },
      salaryFrom: (amount) => `From ${amount}`,
    },
    caseStudies: {
      heading: 'Bikes that came back to life.',
      description: (siteName) =>
        `Repairs by ${siteName}, told from the first problem to the first ride home.`,
      empty: 'No stories published yet.',
      closing: 'Does your bike need a second opinion?',
    },
    services: {
      heading: `Everything we repair, and${nbsp}what it costs.`,
      description: (siteName) =>
        `What ${siteName} repairs, what each service includes and what it costs.`,
      empty: 'No services published yet.',
      included: 'What you get.',
      price: 'Price',
      priceFrom: (price) => `From ${price}`,
      area: 'Area served',
      availableAt: 'Where we offer it',
      others: 'Not quite the one you need?',
      closing: 'Is this what your bike needs?',
      ctaDescription: 'Tell us what the bike is doing and when you can bring it in.',
    },
    locations: {
      heading: 'Find the workshop closest to you.',
      description: (siteName) =>
        `Find the ${siteName} location near you: address, opening hours, phone and directions.`,
      empty: 'No locations published yet.',
      visit: 'Where we are and when we open.',
      hours: 'Opening hours',
      closed: 'Closed',
      directions: 'Get directions',
      services: 'What we do here.',
      others: 'Is another one closer?',
    },
    blogIndex: {
      heading: 'The questions we hear at the counter, answered.',
      description: (siteName) =>
        `Short answers about bike care from the ${siteName} workshop, written by the mechanics.`,
      pageDescription: (siteName, page) =>
        `Older articles about bike care from the ${siteName} workshop. This is page ${page}.`,
    },
    blogCategory: {
      heading: (cat) => `Category: ${cat}`,
      intro: 'Every article on this subject, newest first.',
      description: (cat, siteName) =>
        `Every ${siteName} article in the "${cat}" category, newest first.`,
    },
    blogTag: {
      heading: (tag) => `Tag: #${tag}`,
      intro: 'Every article with this tag, newest first.',
      description: (tag, siteName) => `Every ${siteName} article tagged #${tag}, newest first.`,
    },
    blogAuthors: {
      heading: 'The people behind the answers.',
      description: (siteName) =>
        `Meet the authors who write for ${siteName} and browse the articles each of them has published.`,
      meet: (siteName) => `Everyone who writes here also repairs bikes at ${siteName}.`,
    },
    blogCategories: {
      heading: 'Pick a subject.',
      description: (siteName) =>
        `Browse ${siteName} articles by category to find guides and updates on the topics you need.`,
      browse: 'Every article belongs to one. Start with the closest to your problem.',
    },
    blogTags: {
      heading: 'Look it up by word.',
      description: (siteName) =>
        `Browse every topic tag used on the ${siteName} blog and jump straight to related articles.`,
      browse: 'A tag gathers the articles that talk about the same thing.',
    },
  },
};

export default en;
