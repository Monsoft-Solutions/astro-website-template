# Coding conventions

Lint, `tsc` and Prettier enforce most style; their messages say what to change. These are the rules worth knowing before writing.

- Import across `src/` folders with the path aliases in `tsconfig.json` (`@components/*`, `@utils/*`, …), never `../`.
- Component props are `interface Props`.
- Internal hrefs end with `/`, also in data objects such as navigation, where lint does not look (`check:seo` does).
- Colors, shapes and spacing come from the semantic tokens (`text-ink`, `bg-surface`, `border-line`); default Tailwind colors fail `pnpm verify`.
- Routes under `src/pages/api/` export `const prerender = false`, or the Worker never runs them.
- Pagination is `pageSize: 9` on every route.
- Type `getStaticPaths` with `satisfies GetStaticPaths`, not an annotation.
- No framework islands (React, Vue, Svelte) unless vanilla JS in a `<script>` cannot do the job.
- `console.warn` and `console.error` only.
- Comments only for a non-obvious why. No mention of the task or PR.
- A lint disable needs a reason: `// eslint-disable-next-line <rule> -- <why>`. Stale disables fail lint.
- A new lint rule goes in `eslint.config.mjs`, with any existing violations fixed in the same change.
