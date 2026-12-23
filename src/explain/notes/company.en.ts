import type { CompanyNotes } from './company';

const nbsp = '\u{A0}';
const words = { text: 'Change the words in', path: 'src/i18n/en.ts' };
/** Words under one name in the catalog. */
const named = (name: string) => ({ text: `Look for “${name}” in`, path: words.path });
const jobs = 'src/data/jobs/';

export default {
  aboutTitle: `Say what you believe, not${nbsp}when you were founded.`,
  aboutIntro: {
    lead: 'People open this page when they are almost sure and want to know who they are dealing with. Say what you do, how big you are and who you do it for.',
    where: words,
  },
  aboutStory: {
    title: 'Tell why you started, in three steps.',
    text: 'Leave this area out if the story is only “we saw an opportunity”. Nobody will miss it.',
    where: { text: 'Look for “about”, then “story”, in', path: words.path },
    size: 'section',
    story: [
      { name: 'At first', text: 'What annoyed you enough to start. One real moment is plenty.' },
      { name: 'Then', text: 'What changed when customers or colleagues arrived.' },
      {
        name: 'Today',
        text: 'What you still do the same way. It tells people what to expect from you.',
      },
    ],
  },
  aboutValues: {
    title: 'Turn each value into something people can check.',
    text: '“Quality” and “honesty” say nothing, because nobody promises the opposite. Three or four rules are enough.',
    where: { text: 'Look for “about”, then “values”, in', path: words.path },
    size: 'section',
    points: [
      {
        title: 'Start with a verb',
        description: '“We show you the worn part” is a promise. “Transparency” is a word.',
      },
      {
        title: 'Name what it costs you',
        description: 'A rule that never loses you a sale is not a rule yet.',
      },
      {
        title: 'Keep it if it is true today',
        description: 'Customers will test it. Leave out what you only hope to do.',
      },
      {
        title: 'Ask your team',
        description: 'If they cannot repeat a rule from memory, it is too long.',
      },
    ],
  },

  teamTitle: 'Show who will open the door.',
  teamIntro: {
    lead: 'People trust a name more than a logo. Use this page if customers meet your team or talk to them, even if the team is only you.',
    where: { text: 'Turn this page on or off in', path: 'src/data/site-data.ts' },
  },
  teamPeople: {
    under: 'h1',
    text: 'List the people customers deal with. Nobody needs to see the whole company.',
    where: { text: 'Add one file per person in', path: 'src/data/team/' },
    rows: [
      {
        title: 'The name',
        description:
          'The one customers will ask for. It becomes a link once that person has written an article.',
      },
      {
        title: 'The job',
        description:
          'What this person does for the customer, not the title on the contract. Then one or two sentences: what they are good at, and what to ask them.',
      },
      {
        title: 'The photo',
        description:
          'Taken at work, in the same light for everyone. Leave it out until you have one of each person.',
      },
    ],
  },

  careersTitle: 'Say what a good week here is like.',
  careersIntro: {
    lead: 'The right person already has a job. This page has to give them a reason to write to you. Turn it off if you never hire.',
    where: { text: 'Turn this page on or off in', path: 'src/data/site-data.ts' },
  },
  careersJobs: {
    title: 'List only the jobs you want to fill now.',
    text: 'A job leaves this list on its own after its last day. An old one tells people that nobody looks after this page.',
    where: { text: 'Add one file per job in', path: 'src/data/jobs/' },
    size: 'section',
    rows: [
      {
        title: 'The job',
        description:
          'The name people type into a search, one sentence about the work, and then the place, the hours and the pay.',
      },
    ],
  },
  careersClosing: {
    title: 'Leave the door open.',
    text: 'Some of the best people write when there is no job for them. Remove this area if nobody will answer.',
    where: named('dontSeeRole'),
    size: 'section',
    action: { label: 'Invite them to write', href: '/contact/' },
  },

  jobTitle: 'Use the job title people search for.',
  jobIntro: {
    lead: '“Bike mechanic” gets found, “wheel ninja” does not. Then say in two sentences what the work is and what you do not ask for. The button opens your form or an email.',
    where: { text: 'Write each job in', path: jobs },
    action: { label: 'Name the next step', href: '/contact/' },
  },
  jobFacts: {
    title: 'Put the facts first, pay included.',
    text: 'They decide whether people read on.',
    where: { text: 'They are “location”, “employmentType” and “salary” in', path: jobs },
    size: 'section',
    story: [
      { name: 'Place', text: 'The town, or “Remote”' },
      { name: 'Contract', text: 'Full-time or part-time' },
      { name: 'Pay', text: 'A real range' },
    ],
  },
  jobTasks: {
    title: 'Describe a normal week, not a wish list.',
    text: 'Start with what fills most days.',
    where: { text: 'It is called “responsibilities” in', path: jobs },
    size: 'section',
    lines: ['Begin each line with a verb', 'Write the dull part too', 'Leave out “other tasks”'],
  },
  jobPerson: {
    title: 'Ask only for what you cannot do without.',
    text: 'Every line here sends somebody away.',
    where: { text: 'It is called “qualifications” in', path: jobs },
    size: 'section',
    lines: ['Ask what people have done', 'Leave out years and diplomas', 'Three lines are plenty'],
  },
  jobMore: {
    title: 'Tell the rest as you would at the interview.',
    text: 'The days, the place, the people. This part is free text, with headings of your own.',
    where: { text: 'Write it below the settings in', path: jobs },
    size: 'section',
    points: [
      {
        title: 'The days',
        description: 'When they start, when they stop and who works on weekends.',
      },
      {
        title: 'What happens next',
        description: 'A call, a paid day at work, an answer by Friday. Write it in that order.',
      },
    ],
  },
  jobClosing: {
    title: 'Say exactly what to send.',
    text: 'Name the one thing you want to read, and how soon you answer. It saves both of you a long letter.',
    where: named('applyClosing'),
    size: 'section',
    action: { label: 'Repeat the button from the top', href: '/careers/' },
  },

  changelogTitle: 'Tell people what changed, so they need not ask.',
  changelogIntro: {
    lead: 'New hours, a new service, something you stopped doing. Regular customers read this page, and it shows new ones that somebody is there.',
    where: { text: 'Turn this page on or off in', path: 'src/data/site-data.ts' },
  },
  changelogEntries: {
    under: 'h1',
    text: 'Four a year keep the page alive. If the newest one is over a year old, turn the page off.',
    where: { text: 'Add one file per change in', path: 'src/data/changelog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'The change itself, as a whole sentence',
        description:
          'Then what it means for the customer. Why you did it matters less than what they can do now.',
        detail: 'The kind of change and its date go here',
      },
      {
        title: 'Bad news belongs here too',
        description: 'Say what you stopped, since when, and what people can do instead.',
        detail: 'The newest change always comes first',
      },
      {
        title: 'Do you make software?',
        description:
          'Add a version number to each change. It shows beside the date, and people can link to it.',
        detail: 'The version goes here',
      },
    ],
  },

  contactTitle: 'Ask for the message, not for “contact”.',
  contactIntro: {
    lead: 'Whoever opens this page has decided to write. Say how soon you answer, and what to do when it cannot wait.',
    where: words,
  },
  contactForm: {
    under: 'h1',
    text: 'The other ways to reach you stand here: email, phone, address. List only those that somebody really answers.',
    where: { text: 'Change them in', path: 'src/data/site-data.ts' },
    form: {
      name: {
        label: 'Name',
        hint: 'If sending fails, everything they wrote stays in the form.',
      },
      email: {
        label: 'Email',
        hint: 'The address is checked before the message leaves.',
        value: 'ana.example.com',
        error: 'The error stands under the field and says what to write, like name@example.com.',
      },
      message: {
        label: 'Message',
        hint: 'It arrives in your inbox. Send yourself a test before you show anyone this page.',
      },
      button: 'Show the working form',
    },
  },
  contactPlaces: {
    title: 'Say where people can walk in.',
    text: 'This area shows when you have more than a form to offer: a shop, an office, a second branch.',
    where: { text: 'Add one file per place in', path: 'src/data/locations/' },
    size: 'section',
    points: [
      { title: 'The address', description: 'As people type it into a map.' },
      { title: 'The hours', description: 'Change them here first, before the sign on the door.' },
    ],
  },

  faqTitle: 'Give every question its own answer here.',
  faqIntro: {
    lead: 'The homepage shows the first few. This page holds all of them, and it is a good link to send when somebody asks by email.',
    where: { text: 'Write the questions in', path: 'src/data/faqs.ts' },
  },
  faqList: {
    under: 'h1',
    text: 'Always offer a way to ask what is missing. Those messages are your next questions.',
    where: { text: 'Change this sentence in', path: 'src/i18n/en.ts' },
    questionGroups: [
      {
        category: 'Writing them',
        items: [
          {
            question: 'Whose words should I use?',
            answer:
              'The customer’s. Copy the question from an email as it was asked, and correct only the spelling.',
          },
          {
            question: 'What if the answer is no?',
            answer: 'Start with “No”, then say what you can do instead. It saves everyone a call.',
          },
          {
            question: 'How many are too many?',
            answer:
              'About twenty. After that, people search instead of reading, so write an article.',
          },
        ],
      },
      {
        category: 'Arranging them',
        items: [
          {
            question: 'In which order do they go?',
            answer:
              'As people meet them: before they come, prices, afterwards. Give the questions of one group the same category and they stand together.',
          },
          {
            question: 'Which ones show on the homepage?',
            answer: 'The first four in the file. Put there what people ask before they buy.',
          },
        ],
      },
      {
        category: 'Keeping them true',
        items: [
          {
            question: 'When do I change an answer?',
            answer:
              'The day it stops being true. A wrong price here costs more than a missing one, so read them all twice a year.',
          },
          {
            question: 'When do I take one out?',
            answer: 'When nobody has asked it for a year. A short page is easier to keep true.',
          },
        ],
      },
    ],
  },
} satisfies CompanyNotes;
