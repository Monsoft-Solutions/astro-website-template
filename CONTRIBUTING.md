# Contributing

## Setup

Follow the [quick start](README.md#quick-start). `pnpm install` also sets up the git hooks. No accounts or keys are needed to develop or to run the tests.

## Checks

- `pnpm verify` must pass. CI runs the same steps, then repeats them with every optional section off and with one language.
- `pnpm test:e2e` runs the browser tests on a production build. Install the browser once with `pnpm exec playwright install chromium`. They use port 4322; set `E2E_PORT` to change it. They delete the build output when they finish, so run `pnpm build` again before you preview or deploy.

Put unit tests in `tests/unit/` and browser tests in `tests/e2e/`. A change in behaviour needs a test.

## Commits and pull requests

- [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`, subject not capitalized. A hook checks it.
- One concern per pull request. Say how you checked it.
- Keep English and Spanish equal: a new UI string goes into both catalogs.

## What belongs in the template

Yes: a fix any site would need, something most business websites need, better accessibility, SEO, security or speed.

No: anything specific to one business, brand or industry, a service most sites would not use, or a new runtime dependency without a clear need. The brand stays `SiteTemplate` on `example.com`, and sample content stays invented. Only add images, fonts and icons that may be redistributed, and say where they come from.

Not sure? Open an issue before writing the code.
