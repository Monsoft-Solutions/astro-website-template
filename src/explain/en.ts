import company from './notes/company.en';
import offer from './notes/offer.en';
import reading from './notes/reading.en';
import type { ExplainCatalog } from './types';

export default (templateUrl: string): ExplainCatalog => ({
  switch: { legend: 'What each area shows', explain: 'Explain', example: 'Example' },
  notes: {
    ...offer,
    ...company,
    ...reading,
    action: { label: 'Get the template', href: templateUrl },
    heroTitle: 'Say what you do, in the words your customers use.',
    heroIntro: {
      text: 'People read this first, so it has one job: show them they are in the right place. SiteTemplate is free and open source: a website where every area explains itself.',
      action: { label: 'Get the template', href: templateUrl },
      example: 'Show me an example',
    },
    features: {
      title: 'List what people get, not how it works.',
      text: 'These six points are what this template gives you. Keep yours to six or fewer.',
      where: { text: 'Turn whole areas on or off in', path: 'src/data/site-data.ts' },
      points: [
        {
          title: 'A blog',
          description: 'Answers what customers search for. Turn it off if nobody will write.',
        },
        {
          title: 'Two languages',
          description: 'English and Spanish are ready. Remove one, or add another.',
        },
        {
          title: 'A form that works',
          description: 'It checks every answer, blocks spam and sends you an email.',
        },
        {
          title: 'Found in search',
          description: 'Titles, descriptions and a site map are written and checked for you.',
        },
        {
          title: 'Honest visitor counts',
          description: 'It counts visits only after the visitor says yes.',
        },
        {
          title: 'Quick pages',
          description: 'Pages are built in advance, so they open fast on a weak signal.',
        },
      ],
    },
    services: {
      title: 'Give each service a name people would search for.',
      text: 'Use this area if you sell two or more things. If you sell one, remove it and let the hero do the work.',
      where: { text: 'Add one file per service in', path: 'src/data/services/' },
      rows: [
        {
          title: 'The name',
          description:
            'Two or three plain words. “Roof repair” is better than “Roofing solutions”.',
        },
        {
          title: 'The promise',
          description: 'One sentence on what is different once the job is done.',
        },
        {
          title: 'The limits',
          description: 'Say who it is not for. It saves both of you a call.',
        },
      ],
    },
    work: {
      title: 'Show one job, from the first problem to the finish.',
      text: 'One job told well beats ten logos. Leave this area out until you have a real one to tell.',
      where: { text: 'Write each story in', path: 'src/data/case-studies/' },
      story: [
        {
          name: 'Before',
          text: 'What was wrong, and what it cost the customer in time, money or sleep.',
        },
        {
          name: 'The work',
          text: 'What you did, in the order you did it. Name the hard decision.',
        },
        {
          name: 'After',
          text: 'What changed. Use a number only if you measured it and the customer agrees.',
        },
      ],
    },
    testimonials: {
      title: 'Testimonials',
      quote:
        'Use one or two sentences a customer really said. Pick the ones about what changed, not the ones about how nice you are.',
      name: 'Full name',
      role: 'Their job, and where they work',
      text: 'Ask for permission in writing. Never invent one: an empty space is better, so remove this area until you have a real quote.',
      where: { text: 'Add one file per quote in', path: 'src/data/testimonials/' },
    },
    pricing: {
      title: 'Publish a price, even if it is only “from”.',
      text: 'People who cannot find a price often leave. Remove this area only if every job is quoted by hand.',
      where: { text: 'Change it in', path: 'src/data/pricing.ts' },
      plans: [
        {
          name: 'First option',
          price: 'Low',
          description:
            'The smallest useful thing you sell. It lets people try you without a meeting.',
          cta: { label: 'Name the next step', href: '#contact' },
        },
        {
          name: 'Second option',
          price: 'Usual',
          description: 'What most customers should choose. Tell them so in this sentence.',
          cta: { label: 'Use a verb here', href: '#contact' },
        },
        {
          name: 'Third option',
          price: 'Ask us',
          description: 'For work you cannot price in advance. Say what makes it cost more or less.',
          cta: { label: 'Invite a question', href: '#contact' },
        },
      ],
    },
    questions: {
      title: 'Answer what people ask before they buy.',
      text: 'Take the questions from your inbox, not from your head. Five is plenty.',
      where: { text: 'Change them in', path: 'src/data/faqs.ts' },
      questions: [
        {
          question: 'How long should an answer be?',
          answer:
            'Two or three sentences. Put yes, no or the number first, then the reason. If it needs more, write an article and link to it.',
        },
        {
          question: 'Should I write about refunds?',
          answer:
            'Yes. People look for the awkward answers here. Clear terms build more trust than a promise.',
        },
        {
          question: 'When can I leave this area out?',
          answer: 'When you have not been asked the same thing twice. Add it later, once you have.',
        },
        {
          question: 'How do I translate it?',
          answer:
            'Every question has an English and a Spanish version in the same file. Buttons and menus are translated in src/i18n/.',
        },
      ],
    },
    posts: {
      title: 'Write the answer you keep giving by phone.',
      text: 'The newest three articles appear here on their own. Turn the blog off if you cannot add one every month or two.',
      where: { text: 'Write each article in', path: 'src/data/blog/' },
      rowSize: 'small',
      rows: [
        {
          title: 'The title is the question',
          description: 'Use the words people type into a search, never a joke only you understand.',
        },
        {
          title: 'The answer comes first',
          description: 'Readers leave as soon as they think the page does not have it.',
        },
        {
          title: 'The date is honest',
          description: 'Change it only when you change the advice, and sign with a real name.',
        },
      ],
    },
    homeTeam: {
      title: 'Show the people customers will meet.',
      text: 'Pick two or three. The team page shows everyone else.',
      where: { text: 'Mark a person as “featured” in', path: 'src/data/team/' },
      rows: [
        {
          title: 'The name',
          description: 'The one customers will ask for.',
        },
        {
          title: 'The job',
          description: 'What this person does for the customer, in one or two sentences.',
        },
      ],
    },
    homePlaces: {
      title: 'Tell people where to find you.',
      text: 'This area shows once you add a place. Leave it off if nobody can walk in.',
      where: { text: 'Add one file per place in', path: 'src/data/locations/' },
      points: [
        {
          title: 'The address',
          description: 'As it is on the building, so a map can find it.',
        },
        {
          title: 'The hours',
          description: 'Many people come to this page only for these. Keep them right.',
        },
      ],
    },
    contact: {
      title: 'Ask only for what you need to reply.',
      text: 'Three fields are enough for a first message. Each extra field is one more reason to stop.',
      where: { text: 'Change the fields and limits in', path: 'src/schemas/contact.ts' },
      form: {
        name: {
          label: 'Name',
          hint: 'The label stays above the box, so it never disappears.',
        },
        email: {
          label: 'Email',
          hint: 'A hint says why you ask, or what to write.',
          value: 'ana.example.com',
          error: 'This is an error: it says what to fix. Add an @, like name@example.com.',
        },
        message: {
          label: 'Message',
          hint: 'Say how soon you will reply, and keep that promise.',
        },
        button: 'Show the working form',
      },
    },
    closing: {
      title: 'End with one thing to do.',
      text: 'Whoever reads this far is interested. Say what to tell you, then show one button, so nobody has to look for it.',
      where: { text: 'Choose what the button does in', path: 'src/data/site-data.ts' },
      size: 'section',
      action: { label: 'Say what happens next', href: '/contact/' },
    },
    footer: {
      text: 'People scroll to the bottom to find what they missed: an address, a legal page, a way back.',
      where: { text: 'Change the links in', path: 'src/data/navigation.ts' },
    },
    address: 'Your street and city, or nothing if you work online.',
    notice:
      'SiteTemplate is free and open source. The switch at the top shows this page filled in.',
  },
});
