import type { ReadingNotes } from './reading';

const writeArticles = { text: 'Write each article in', path: 'src/data/blog/' };
const legalText = { text: 'Change it in', path: 'src/data/legal-content.ts' };
const words = { text: 'Change the words in', path: 'src/i18n/en.ts' };

export default {
  blogTitle: 'Collect the answers you give every week.',
  blogIntro: {
    lead: 'This page lists every article. It brings in people who do not know you yet. Turn it off if nobody will write for it.',
    where: { text: 'Turn the blog on or off in', path: 'src/data/site-data.ts' },
  },
  blogList: {
    under: 'h1',
    rowSize: 'small',
    text: 'The newest article comes first, nine to a page. Each file you add appears here on its own.',
    where: writeArticles,
    rows: [
      {
        title: 'The title asks the question',
        description: 'It is also the line people see in search results, so use their words.',
      },
      {
        title: 'The sentence gives the answer',
        description: 'Do not make people click to find out. Those who want more will.',
      },
      {
        title: 'The picture shows something',
        description:
          'Add one only if it helps to understand. Without it, the list looks like this.',
      },
    ],
  },
  categoryTitle: 'Give each subject its own page.',
  categoryIntro: {
    lead: 'It builds itself from the category you write in each article. Three or four broad subjects are enough.',
    where: { text: 'Set the category in', path: 'src/data/blog/' },
  },
  categoriesTitle: 'Keep the list of subjects short.',
  categoriesIntro: {
    lead: 'People choose faster from four names than from twelve. Use words a customer knows, and put each article in one.',
    where: { text: 'Set the category in', path: 'src/data/blog/' },
  },
  tagTitle: 'Gather what belongs together.',
  tagIntro: {
    lead: 'This page lists the articles that share a tag. A tag with a single article helps nobody.',
    where: { text: 'Set the tags in', path: 'src/data/blog/' },
  },
  tagsTitle: 'Use a tag only when it comes back.',
  tagsIntro: {
    lead: 'Tags are for small things: a part, a tool, a season. Add one when a second article needs it.',
    where: { text: 'Set the tags in', path: 'src/data/blog/' },
  },
  authorsTitle: 'Say who is giving the advice.',
  authorsIntro: {
    lead: 'People trust a name and a job more than “the team”. Someone appears here once they have written or checked an article.',
    where: { text: 'Add one file per person in', path: 'src/data/authors/' },
  },
  authorTitle: 'Show why this person knows.',
  authorIntro: {
    lead: 'Two sentences are enough: what they do, and for how long. Use a real photo. Their articles follow on their own.',
    where: { text: 'Change the profile in', path: 'src/data/authors/' },
  },
  authorWritten: {
    size: 'section',
    title: 'Let the articles speak.',
    text: 'Everything this person signed, newest first. The list fills itself.',
    where: { text: 'Set “author” in', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'Sign what you know',
        description: 'Name whoever gave the answer, not whoever runs the business.',
      },
    ],
  },
  authorReviewed: {
    size: 'section',
    title: 'Say who checked the advice.',
    text: 'Use it when a second person read an article before you published it.',
    where: { text: 'Set “reviewedBy” in', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'A second pair of eyes',
        description: 'It matters most where a mistake costs people money or their health.',
      },
    ],
  },
  articleTitle: 'Put the question in the title.',
  articleByline: {
    lead: 'Answer it in the first two sentences. Then sign with a real name and an honest date.',
    where: writeArticles,
  },
  relatedPosts: {
    size: 'section',
    title: 'Offer the next thing to read.',
    text: 'Up to three articles appear here on their own. With nothing in common, this area stays away.',
    where: { text: 'Set the category and the tags in', path: 'src/data/blog/' },
    rowSize: 'small',
    rows: [
      {
        title: 'The same category',
        description:
          'Counts as much as two tags. That is why a few broad subjects work better than many.',
      },
      {
        title: 'The same tags',
        description: 'Each one they share moves an article up the list.',
      },
    ],
  },
  searchTitle: 'Help people who know what they want.',
  searchIntro: {
    lead: 'Search reads every page and article by itself. Turn it off if you have fewer than ten pages: a menu is quicker.',
    where: { text: 'Turn search on or off in', path: 'src/data/site-data.ts' },
  },
  privacyTitle: 'Say what you do with people’s data.',
  privacyIntro: {
    lead: 'Most countries ask for this page. The text below is a starting point, not legal advice: have a lawyer read it first.',
    where: legalText,
  },
  termsTitle: 'Write the rules down before you need them.',
  termsIntro: {
    lead: 'Say what you promise and what you do not. The text below is a starting point: have a lawyer read it first.',
    where: legalText,
  },
  notFoundTitle: 'Say what happened, then show a way back.',
  notFoundIntro: {
    lead: 'People land here from an old link or a typing mistake. One sentence is enough, with a way home and a link to search.',
    where: words,
    action: { label: 'Go to the homepage', href: '/' },
    more: { label: 'Search the site', href: '/search/', feature: 'search' },
  },
  serverErrorTitle: 'Take the blame, and say what to do next.',
  serverErrorIntro: {
    lead: 'This page appears only when the website itself fails. Nobody should wonder whether it was their fault.',
    where: words,
    action: { label: 'Go to the homepage', href: '/' },
    more: { label: 'Write to us', href: '/contact/' },
  },
} satisfies ReadingNotes;
