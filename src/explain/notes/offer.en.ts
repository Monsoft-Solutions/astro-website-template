import type { OfferNotes } from './offer';

export default {
  servicesTitle: 'Put everything you sell on one page.',
  servicesIntro: {
    lead: 'People come here to find the one thing they need and what it costs. If you sell a single thing, turn these pages off and let the homepage do it.',
    where: { text: 'Turn these pages on or off in', path: 'src/data/site-data.ts' },
  },
  servicesList: {
    under: 'h1',
    text: 'Each service is one file. It gives you this line and a page of its own.',
    where: { text: 'Add one file per service in', path: 'src/data/services/' },
    rows: [
      {
        title: 'The order',
        description: 'Start with what people ask for most. A number in each file sets its place.',
        detail: 'Called “order” in the file',
      },
      {
        title: 'The sentence',
        description: 'Say what gets done, not how good you are at it. One sentence is enough.',
        detail: 'Called “summary” in the file',
      },
      {
        title: 'The price',
        description: 'Show a number, or where it starts. Nobody should have to call to find out.',
        detail: 'Called “price” in the file',
      },
    ],
  },
  serviceTitle: 'One service, one page.',
  serviceIntro: {
    lead: 'Someone who searches for this service lands here first, without seeing your homepage. Say what gets done and when it is ready. Then show one button, for the next step.',
    where: { text: 'Write each page in', path: 'src/data/services/' },
    action: { label: 'Name the next step', href: '/contact/' },
  },
  serviceIncluded: {
    title: 'List what the price includes.',
    text: 'Put the price beside the list, so people can judge both at once.',
    where: { text: 'They are called “price” and “features” in', path: 'src/data/services/' },
    size: 'section',
    lines: [
      'Start with what people ask about on the phone.',
      'Write each line as something they will receive.',
      'Name what costs extra, if people often expect it.',
      'Stop at six lines.',
    ],
  },
  serviceText: {
    title: 'Answer what people ask at the counter.',
    text: 'This part is free text, with headings of your own. Two short ones are enough.',
    where: { text: 'Write it below the settings in', path: 'src/data/services/' },
    size: 'section',
    points: [
      { title: 'The day', description: 'When to come, what to bring, and when it is ready.' },
      { title: 'The surprise', description: 'What you do when the job turns out bigger.' },
    ],
  },
  serviceOthers: {
    title: 'Help whoever opened the wrong page.',
    text: 'These are your other services. You never have to update this list.',
    where: { text: 'They follow the order you set in', path: 'src/data/services/' },
    size: 'section',
    points: [
      {
        title: 'It fills itself',
        description: 'Add a service, and it appears here on the pages of the others.',
      },
      {
        title: 'It stops at three',
        description: 'A longer list makes people choose all over again.',
      },
    ],
  },

  locationsTitle: 'Show every place you work from.',
  locationsIntro: {
    lead: 'People want to know which place is closest and whether it is open. Use this page if you have two or more. With one, the contact page is enough.',
    where: { text: 'Turn these pages on or off in', path: 'src/data/site-data.ts' },
  },
  locationsList: {
    under: 'h1',
    text: 'Each place is one file. What you write there shows here, on its own page and on the contact page.',
    where: { text: 'Add one file per place in', path: 'src/data/locations/' },
    points: [
      {
        title: 'The name',
        description:
          'Use the neighborhood or the street, as people say it. “Downtown” is better than “Branch 2”.',
      },
      {
        title: 'The address',
        description: 'Write it as it is on the building, so a map can find it.',
      },
      {
        title: 'The hours',
        description: 'Only the days you open are listed here. The place’s own page shows the rest.',
      },
      {
        title: 'The phone',
        description: 'Give each place its own number, if it has one. A tap on a phone calls it.',
      },
    ],
  },
  locationTitle: 'Help people find the door.',
  locationIntro: {
    lead: 'This page is for someone who searches for you nearby and may already be on the way. Say where the place is, starting from something they know.',
    where: { text: 'Write each page in', path: 'src/data/locations/' },
    action: { label: 'Name the next step', href: '/contact/' },
  },
  locationVisit: {
    title: 'Say where you are and when you open.',
    text: 'Check the hours before every holiday. A closed door costs you a customer.',
    where: { text: 'Change the address and the hours in', path: 'src/data/locations/' },
    size: 'section',
    points: [
      {
        title: 'One line for several days',
        description: 'Write “Mo-Fr 09:00-17:00” in the file. The page turns it into words.',
      },
      {
        title: 'The days you close',
        description: 'Leave them out of the file. The page then says that you are closed.',
      },
    ],
  },
  locationText: {
    title: 'Say what a map cannot.',
    text: 'This part is free text, with headings of your own.',
    where: { text: 'Write it below the settings in', path: 'src/data/locations/' },
    size: 'section',
    points: [
      { title: 'The door', description: 'Which one it is, and whether there are steps.' },
      { title: 'The car', description: 'Where to park, or that there is nowhere.' },
    ],
  },
  locationServices: {
    title: 'Say what people can get here.',
    text: 'If one place does less than the others, say so before anyone makes the trip.',
    where: { text: 'Name its services in', path: 'src/data/locations/' },
    size: 'section',
    rows: [
      {
        title: 'The name',
        description: 'It leads to the page of that service, so you write nothing twice.',
      },
      {
        title: 'The sentence',
        description: 'It comes from that page too. Change it once and it changes everywhere.',
      },
    ],
  },
  locationOthers: {
    title: 'Point to the next closest place.',
    text: 'This is for whoever opened the wrong one. You never have to update it.',
    where: { text: 'The order is set in', path: 'src/data/locations/' },
    size: 'section',
    points: [
      {
        title: 'Only if there is another',
        description: 'With a single place, this area does not appear.',
      },
    ],
  },

  pricingTitle: 'Say what people pay and what they get for it.',
  pricingIntro: {
    lead: 'Use this sentence for what is included and what costs extra. Turn the page off only if you quote every job by hand.',
    where: { text: 'Change the prices in', path: 'src/data/pricing.ts' },
  },
  pricingPlans: {
    under: 'h1',
    plans: [
      {
        name: 'The small one',
        price: 'Low',
        description: 'The least people can spend and still go home happy.',
        features: [
          'Write three to five lines',
          'Name things they can see',
          'Say how long it takes',
        ],
        cta: { label: 'Say what happens next', href: '#questions' },
      },
      {
        name: 'The usual one',
        price: 'Usual',
        description: 'What most people should choose. Only this one gets a solid button.',
        features: [
          'Start with what the small one lacks',
          'Keep the same order in every list, so people can compare',
          'Leave out what everyone expects',
          'Avoid words only you use',
        ],
        cta: { label: 'Use a verb here', href: '#questions' },
        highlighted: true,
      },
      {
        name: 'The open one',
        price: 'Ask us',
        description: 'For work you cannot price in advance. Say what moves the price.',
        features: [
          'Say what you need to know first',
          'Say when they get the number',
          'Give an example, if you have one',
        ],
        cta: { label: 'Invite a question', href: '#questions' },
      },
    ],
  },
  pricingComparison: {
    title: 'Compare them only where they differ.',
    text: 'Use this table when the lists are not enough to choose. With one or two prices, leave it out.',
    where: { text: 'It is called “comparison” in', path: 'src/data/pricing.ts' },
    size: 'section',
    comparison: {
      plans: ['The small one', 'The usual one', 'The open one'],
      rows: [
        { feature: 'How long it takes', values: ['In minutes', 'In days', 'Your best guess'] },
        { feature: 'What they must do', values: ['Nothing', 'Book a day', 'Talk to you'] },
        { feature: 'What only some include', values: ['No', 'Yes', 'Yes'] },
        {
          feature: 'What they all include',
          values: ['Leave this out', 'Leave this out', 'Leave this out'],
        },
      ],
    },
  },
  pricingQuestions: {
    title: 'Settle the doubts about money here.',
    text: 'Three or four answers are enough. They belong next to the price, not on another page.',
    where: { text: 'Change them in', path: 'src/data/pricing.ts' },
    size: 'section',
    questions: [
      {
        question: 'What do people want to know first?',
        answer: 'What costs extra, when they pay, and whether the price can still change.',
      },
      {
        question: 'What if my prices change often?',
        answer: 'Show the lowest one with “from”, and say what makes it go up.',
      },
      {
        question: 'Where do the other questions go?',
        answer: 'On the questions page. Those are in src/data/faqs.ts.',
      },
    ],
  },

  caseStudiesTitle: 'Show work you have finished.',
  caseStudiesIntro: {
    lead: 'People look for a job like theirs. Until you have a real one, turn this page off.',
    where: { text: 'Turn these pages on or off in', path: 'src/data/site-data.ts' },
  },
  caseStudiesNewest: {
    title: 'Tell the newest one right here.',
    text: 'Three short texts, so people get the story without a click. One good one is enough to begin.',
    where: {
      text: 'They are called “before”, “work” and “after” in',
      path: 'src/data/case-studies/',
    },
    size: 'section',
    story: [
      { name: 'Before', text: 'The problem, as the customer told it to you.' },
      { name: 'The work', text: 'The one thing you did that made the difference.' },
      { name: 'After', text: 'What they can do again, and how long it took.' },
    ],
  },
  caseStudiesList: {
    under: 'h1',
    text: 'The older stories follow here on their own. Add the next one when you have it.',
    where: { text: 'Add one file per story in', path: 'src/data/case-studies/' },
    rows: [
      {
        title: 'The title says what changed',
        description:
          'A customer’s name alone says little. Put who it was for in the sentence beside it.',
        detail: 'The newest of them comes first',
      },
    ],
  },
  caseStudyTitle: 'Say what changed, in the title.',
  caseStudyIntro: {
    lead: 'One sentence more: who it was for and how they use it. Here readers decide if this is about someone like them.',
    where: { text: 'Write each story in', path: 'src/data/case-studies/' },
  },
  caseStudyText: {
    text: 'Begin with the problem, name the hard decision and end with what changed. If the customer prefers no name, write “a family of four”.',
    where: {
      text: 'You can add a wide photo, numbers you measured and a quote in',
      path: 'src/data/case-studies/',
    },
  },
} satisfies OfferNotes;
