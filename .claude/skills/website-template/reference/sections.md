# Compose a page from the building blocks

They live in `src/components/sections/`; shared prop types are in `src/utils/section-types.ts`. Copy comes from the catalog or an entry, never literals. Every color and size comes from the tokens ([theming.md](theming.md)).

Write the headline of each area as a sentence that says what the visitor gets, not a label ("The price on the board is the price you pay", not "Pricing").

## The frame

| Component           | Use                                                                        | Props beyond copy                                                                                                                                                                                                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Hero.astro`        | Top of the homepage                                                        | `title`, `description`, `primaryCta`, `secondaryCta`, `image` (a wide picture under the words; from `sm` up the headline is then smaller); slots `title`, `intro`                                                                                                                                                               |
| `PageHeading.astro` | Top of every other page: breadcrumbs, `h1`, its purpose, up to two buttons | `title`, `description`, `breadcrumbs`, `primaryCta`, `secondaryCta`; default slot goes under the description                                                                                                                                                                                                                    |
| `Area.astro`        | One area: headline, a side note with links, the content                    | `id`, `title`, `note`, `links[{ href, label }]`, `size: 'page' \| 'section'` (headline size; `section` inside inner pages), `layout: 'beside' \| 'wide'` (`wide` puts the note above and gives the content all columns), `searchable`; slots `side` (more in the note's column), `lead` (between headline and content), default |

## What goes inside an `Area`

| Component              | Shows                                                            | Props                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `Points.astro`         | Up to six short facts in two columns                             | `items[{ title, description }]`, `heading`                                                                                     |
| `Rows.astro`           | One row per thing you offer or publish: name, sentence beside it | `items[{ title, description, href?, detail?, image? }]` (`detail` may be several lines), `size: 'large' \| 'small'`, `heading` |
| `Story.astro`          | A job in steps, such as before, work and after                   | `steps[{ name, text }]`                                                                                                        |
| `Lines.astro`          | Whole sentences, one per line                                    | `items` (strings)                                                                                                              |
| `Plans.astro`          | Prices as very large figures; needs `layout="wide"`              | `plans[{ name, price, period?, description, features?, cta, highlighted? }]`, `heading`                                        |
| `PlanComparison.astro` | A table of where plans differ, in an area of its own             | `plans[]` (names), `rows[{ feature, values[] }]`. The pricing page shows it when `pricing.ts` has a `comparison`               |
| `FaqAccordion.astro`   | Questions as native `<details>`, no JS                           | `groups[{ category?, items[{ question, answer }] }]`, `heading`, `openFirst`. Emit `buildFAQSchema` from the page              |
| `Stats.astro`          | Large figures with what they mean                                | `stats[{ value, label, description? }]`                                                                                        |
| `LogoCloud.astro`      | Logos of clients or partners                                     | `logos[{ name, src, href?, width, height }]`                                                                                   |

`heading` is the level of the names inside: `h3` under an area's headline, `h2` right under the page's `h1`.

## Bands that stand alone

| Component              | Shows                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `Testimonials.astro`   | The first quote across the page, the others below it at reading size. Quote marks follow the language   |
| `CtaBand.astro`        | A closing sentence and `primaryCta`, optional `secondaryCta`                                            |
| `WidePhoto.astro`      | A photo as wide as the page, between two areas or under the heading of a page (`underHeading`): `image` |
| `CollectionBand.astro` | `title`, `link?`, entries in the slot: related posts, other services                                    |

```astro
<BaseLayout title={t.nav.warranty} description={t.pages.warranty.description}>
  <PageHeading
    title={t.pages.warranty.heading}
    description={t.pages.warranty.description}
    breadcrumbs={[
      { label: t.nav.home, href: getLocalizedPath('/', locale) },
      { label: t.nav.warranty },
    ]}
  />
  <Area title={t.pages.warranty.covered} note={t.pages.warranty.note} size="section">
    <Points items={t.pages.warranty.points} />
  </Area>
  <CtaBand title={t.pages.warranty.closing} primaryCta={mainAction(locale)} />
</BaseLayout>
```

## The homepage

`src/components/pages/HomePageBody.astro` lists its sections; reorder or delete lines there. Each section in `src/components/home/` fetches its own entries and takes only `locale`: `FeaturesSection`, `ServicesSection`, `CaseStudiesSection`, `TestimonialsSection`, `PricingSection`, `QuestionsSection`, `LatestPostsSection`, `TeamSection`, `LocationsSection`, `ContactSection`. A section disappears when its flag is off or this language has no entries, so none needs an `isEnabled()` around it.

- **Services** show entries marked `featured` (all of them when none is), testimonials and team members only `featured` ones. No team member is as shipped, so that area is off.
- **Work** tells the newest case study that has a `story` (`before`, `work`, `after`); without one it lists the newest three. Its `image` and `imageAlt` add a wide photo under the story.
- **Hero picture:** `src/data/hero-image.ts`, off as shipped.
- **Buttons** follow `siteData.primaryAction` and `siteData.secondaryAction` through `@utils/actions`.
- `<Explain>` around a section belongs to the template's own notes: [explain.md](explain.md).

Pictures (`image.src`, `avatarUrl`, logo `src`) take an import from `@assets/…`, which is resized at build, or a path into `public/`, which is not. Prefer the import for photos.

- Only the homepage uses `rawTitle`; other pages pass a bare `title`.
- A link into an optional section (e.g. `/pricing/`) must sit behind `isEnabled('pricing')` ([feature-flags.md](feature-flags.md)).
- Testimonials are visible text only. Google shows no stars for reviews a business publishes about itself, so they get no Review JSON-LD; `withReviews` ([jsonld.md](jsonld.md)) is for products and similar.
- Social images: register the page in `src/data/og-pages.ts` ([pages.md](pages.md#5-og-image)).
