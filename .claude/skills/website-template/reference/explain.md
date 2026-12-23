# The Explain layer

Every page of the template has two versions. **Explain** says what each area is for and which file to edit. **Example** is the site's ordinary content, here an invented bike workshop. The switch in the header sweeps from one to the other without moving anything.

Only the template shows it. A real site sets `explain: false` in `src/data/site-data.ts` (`init-project` does it, and `pnpm check:launch` fails until it is done). Off means nothing of it reaches the HTML, CSS, JavaScript or fonts, and no gap is left.

## Files

Everything is in `src/explain/`:

- `en.ts`, `es.ts`: the notes of the homepage and those several pages share, typed by `types.ts`. A site language without notes shows those of the default language.
- `notes/`: the notes of the other pages, in three groups: `offer` (services, locations, prices, finished work), `company` (about, team, careers, changelog, contact, questions) and `reading` (blog, search, legal, error pages). `offer.ts` has their type and the paths they explain, `offer.en.ts` and `offer.es.ts` the words.
- `index.ts`: the catalogs, and `templateUrl`, where "Get the template" leads.
- `Explain.astro`: wraps a piece of the site. `<Explain note="services">…</Explain>` shows the note `services` or its slot. An empty slot shows nothing.
- `ExplainNote.astro`, `ExplainForm.astro`, `ExplainWhere.astro`: draw a note with the same building blocks as the area it stands for.
- `pages.ts`: the pages with notes. A path that ends in `*` covers every page below it. Every other page is the site as it is, without the switch.
- `ExplainSwitch.astro`, `ExplainMemory.astro`, `ExplainHead.astro`, `explain.css`, `font.ts`: the switch, the script that remembers it, the styles and the code font.

## Explain another area

1. Add the note to the interface of its group (`ExplainNotes` in `types.ts`, or a file in `notes/`) and to every language that has notes; the others show the default language's. Name the file to edit in `where.path`; a unit test checks that it exists.
2. Wrap the area: `<Explain note="…">`. A note with a `title` must stand for one `<Area>` (or `<Testimonials>`), so headline, note and content line up. On a page that has none yet, add its path to `pages.ts` or to its group's paths.
   - The top of a page takes two: `<Explain slot="title" note="aboutTitle">` and `<Explain slot="intro" note="aboutIntro">` in `<PageHeading>`. The second is a `PageNote`: a `lead`, the file to edit and, where the page has buttons, `action` and `more`, which stand at the same height as the real ones.
   - An area right under the `h1`, without a headline of its own, takes a `ListNote`: `under: 'h1'` in place of the `title`.
   - The column beside a text that stays as it is takes a `SideNote`.
   - A page that ends with a `<CtaBand>` shares the note `closing`, unless it has something of its own to say.
   - Text that people read for itself (articles, legal pages, search results) has a note at the top only. So have the lists of one category, one tag, all tags and all authors, which are the page's only area.
   - On a phone a note stands above its area's content, so keep its lines shorter than the ones it stands for, or the example gets a hole below it. Name the setting to change (“It is called “salary” in”) when several notes lead to one file.
3. Use only classes that a site component uses too, or write the style in `explain.css`: Tailwind does not read this folder, so that nothing of it reaches the site's stylesheet. A unit test checks it.
4. The hidden version stays out of screen readers, search and copied text, so each version needs its own complete text and heading. Check the page at 375 and 1440 px in both states.

The switch is two radio buttons. A small script remembers the choice and writes it on `<html>` as `data-explain-mode`, which the styles read. Without JavaScript they read the buttons through `:has()`; don't use that otherwise, because Chromium misses changes to it after the choice was restored. After a form is sent, the page shows the example, whatever was chosen, because the answer is there.

## Show it in public

Both versions are in the HTML, so a crawler that ignores CSS reads the notes and the example. Build a public demo with `PUBLIC_SITE_INDEXABLE=false` and its own address in `PUBLIC_SITE_URL`: invented prices, jobs and reviews must not reach search results.

## Delete it

Switched off, the folder costs a site nothing. To remove it anyway, with its tests, every `<Explain>` tag and what the docs say about it:

```sh
node scripts/remove-explain.mjs
pnpm lint:fix && pnpm format && pnpm verify
```

It wants a clean working tree, because git is the way back. It names any file it expected to change and could not, such as a README you have rewritten. `.github/homepage.png` still shows the switch: replace it with a picture of your site.
