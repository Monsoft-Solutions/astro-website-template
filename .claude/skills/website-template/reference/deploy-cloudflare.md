# Deploy to Cloudflare Workers

## Config

- `cloudflare.config.ts`: rename `worker.name` per site (becomes `<name>.<account>.workers.dev`); bump `compatibilityDate` when upgrading. The CLI is `cf` (a dev dependency; run it as `pnpm exec cf`).
- The build writes [Build Output](https://developers.cloudflare.com/cf/projects/) to `.cloudflare/output/v1/`. Static files are in `.cloudflare/output/v1/workers/default/assets/` (`scripts/build-output.mjs` holds the path for scripts); the resolved Worker config is `worker.config.json` one level up.
- `astro dev`, `build` and `sync` (the `postinstall`) write binding and runtime types to `.cloudflare/types/index.d.ts`. `tsconfig.json` leaves them out: the Workers runtime types clash with the DOM types of the browser scripts.
- Keep `assets.runWorkerFirst: ['/api/*']`: browser form POSTs are navigation requests and the asset router can answer them with 405 instead of invoking the Worker (curl won't reproduce it). Add other on-demand prefixes here.
- `astro.config.mjs`: `adapter: cloudflare({ imageService: 'compile', prerenderEnvironment: 'node' })`. Images are optimized at build; on-demand routes pass images through. Prerendering runs in Node because build-time code (OG images, astro-icon) reads the file system.
- Origin check: Astro's `checkOrigin` stays on, so a form post is accepted only when its `Origin` is the host that serves the page. `security.allowedDomains` (apex + `www` of `siteData.url`) only says which forwarded host names Astro trusts; it does not close the `workers.dev` address or another domain. Send the form once on the first real deploy to confirm it.

## Environment

All variables are declared in `env.schema` in `astro.config.mjs`; the server secrets come from the list in `src/data/local-secrets.ts`.

| Kind                                                                                                                     | Local                                  | Production                                        |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | ------------------------------------------------- |
| Server secrets (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `CONTACT_FROM_NAME`, `TURNSTILE_SECRET_KEY`) | `.dev.vars` (from `.dev.vars.example`) | Worker secrets (below)                            |
| `PUBLIC_*` (`PUBLIC_GA_MEASUREMENT_ID`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_SITE_URL`, `PUBLIC_SITE_INDEXABLE`)         | `.env` (from `.env.example`)           | Build environment (inlined at build, not secrets) |

## Secrets

- `astro dev` and `astro preview` pass the Worker **only the secrets declared** in `cloudflare.config.ts`. The config declares every `.dev.vars` entry that has a value. Without a `.dev.vars`, it declares the server secrets filled in `.env` / `.env.local`; once `.dev.vars` exists, secrets in those files are ignored. After adding an entry, rebuild before `pnpm preview`.
- `cf deploy` **fails while a declared secret is unset** on the Worker. Deploying from a machine with filled local secrets therefore needs those same secrets in production; entries left empty stay optional.
- Set or change one (the Worker must already exist): `pnpm exec cf workers secrets update <NAME> --worker <worker-name>`. In a script, add `--type secret_text` and pipe the value in.
- First deploy, or several at once: put the production values in a `.env`-format file outside the repo and run `pnpm run deploy --secrets-file <path>`. Secrets the file leaves out are kept.

Sources: [secrets in `cf`](https://developers.cloudflare.com/cf/wrangler/reference/), [`cf deploy` options](https://developers.cloudflare.com/cf/projects/), [declaring secrets](https://developers.cloudflare.com/cf/wrangler/migrate/). Local behavior was tested; the production commands were not (they need an account).

## Deploy from GitHub Actions

`.github/workflows/ci.yml` can deploy production. It is off until the repository turns it on, so the template and forks never deploy by accident.

| Setting (Settings → Secrets and variables → Actions, or Settings → Environments)               | Kind                                    | For                                              |
| ---------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`                                                | secrets of the `production` environment | the deploy job                                   |
| `DEPLOY_ENABLED=true`                                                                          | repository variable                     | production deploy on every push to `main`        |
| `PUBLIC_GA_MEASUREMENT_ID`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_LEAD_STORAGE`, `INDEXNOW_KEY` | repository variables                    | the same build settings as locally, all optional |

- Keep the token an **environment** secret, never a repository secret: any workflow on a branch of this repository, including one a pull request edits, can read repository secrets. Limit the `production` environment to the `main` branch.
- Token: start from the **Edit Cloudflare Workers** template, limited to one account, and add D1 edit when lead storage is on ([Cloudflare](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)). An account-owned token can instead be limited to chosen Workers with the Editor [role](https://developers.cloudflare.com/workers/authorization/workers/) (the Worker must exist; D1 stays a separate permission). Not tested.
- The first deploy happens from a machine (`pnpm run deploy --secrets-file <path>`), because the launch check reads the secret names from a Worker that must exist.
- **Production** runs after the `verify` and browser-test jobs: build → `check:seo` → `check:launch --remote` → lead migrations → IndexNow plan → `cf deploy --prebuilt` → `check:live` → IndexNow submit. It uses the GitHub environment `production`; add reviewers there to approve each deploy. The speed job only warns and is not waited for.
- **`check:live`** fetches the real site: every sitemap URL answers 200 and is indexable, robots.txt and the sitemap are the built ones, the security headers are sent, unknown paths are 404. Rules Cloudflare adds to robots.txt are a warning; blocking a search crawler fails. A failure does not roll back: `pnpm exec cf workers deployments list` shows what to return to.
- Not tested: every step that needs an account (deploy, `secrets list`, D1, IndexNow against the real endpoint). `check:live` and the IndexNow script are tested against a local server, and the built Worker against a dry run.

### IndexNow

Set `siteData.indexNowKey` or `INDEXNOW_KEY` (8 to 128 letters, digits or dashes; public). Indexable builds then serve `/<key>.txt`, and the deploy submits only new, changed and removed pages, comparing with `/indexnow-manifest.json` on the live site. A deploy from a machine or Workers Builds neither writes the manifest nor submits, so the next GitHub deploy submits every page. Google does not use IndexNow.

## Previews

The workflow has no preview job, on purpose. A preview deploy needs a Cloudflare token, and:

- `cf previews deploy` builds the project first, so the pull request's code and dependencies would run next to the token.
- `cf previews deploy --prebuilt` can upload a folder built elsewhere, but takes the Worker's name and bindings from that folder's `worker.config.json`, so whoever wrote the pull request chooses them.
- Cloudflare's [token scopes](https://developers.cloudflare.com/workers/authorization/workers/) stop at the Worker. A token that can deploy a Worker's previews can deploy its production.

Make previews from a machine, for code you have read:

```sh
PUBLIC_SITE_INDEXABLE=false PUBLIC_LEAD_STORAGE=false pnpm exec cf previews deploy --preview-name <name>
pnpm exec cf previews delete <name> --worker <worker-name>
```

- **Forms.** A Worker Preview rejects every post unless both Turnstile keys are set: build with `PUBLIC_TURNSTILE_SITE_KEY` and set `TURNSTILE_SECRET_KEY` as a [preview secret](https://developers.cloudflare.com/workers/previews/configuration/) (the widget must allow the preview hostname). Production secrets and bindings are not inherited. Do not give a preview the real `CONTACT_TO_EMAIL` without Turnstile.
- **Lead storage.** A preview never uses the production database. See [lead-storage.md](lead-storage.md).
- Preview URLs are public; [Cloudflare Access](https://developers.cloudflare.com/workers/previews/#access-control) can protect them.
- Workers Builds runs its own [Preview command](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#preview-command): set it to `PUBLIC_SITE_INDEXABLE=false pnpm exec cf previews deploy`. It gives the pull request's code whatever token Workers Builds holds, so enable branch builds only if everyone who can push is trusted.
- Not tested without an account.

## Preview / staging builds

Set `PUBLIC_SITE_URL=<preview origin>` and `PUBLIC_SITE_INDEXABLE=false` on every non-production build: canonicals, hreflang, sitemap and OG URLs then point at the preview host, every page is `noindex, nofollow` and robots.txt disallows everything. A noindex build with `TURNSTILE_SECRET_KEY` but no site key rejects form posts. Production leaves both unset (`siteData.url` falls back to the URL in `deployment`, and only `astro build` output is indexable).

## Security headers

`src/middleware.ts` adds them to Worker responses; `src/integrations/security-headers.ts` writes the same set (from `src/utils/security-headers.ts`) into the build output's `_headers` for prerendered pages. Add third-party origins via `cspExtraSources`.

Two sets of paths get extra `_headers` rules (with `search` on):

- `'wasm-unsafe-eval'` for Pagefind, only on each locale's `/search/` and on `/pagefind/pagefind-worker.js` (a worker follows the CSP of its own script response). Matching rules are cumulative, so these detach the site-wide CSP with `! Content-Security-Policy` before setting theirs.
- A one-year immutable `Cache-Control` on Pagefind's content-hashed index, fragment, filter and meta files.

## 404 pages per locale

Cloudflare serves the nearest `404.html` up the tree. `src/integrations/locale-error-pages.ts` copies each `<locale>/404/index.html` to `<locale>/404.html`, so `/es/<missing>` answers in Spanish.

## Run and deploy

- Local production check: `pnpm build && pnpm preview` (the Worker runs in `workerd` with `.dev.vars`).
- Check a build without an account: `pnpm build && pnpm exec cf deploy --prebuilt --dry-run`.
- Sign in once: `pnpm exec cf auth login` (a Wrangler login is not reused). CI sets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Deploy from a machine: `pnpm run deploy` (`astro build && cf deploy --prebuilt`). Write `run`: `pnpm deploy` is pnpm's built-in workspace command.
- Workers Builds (Git integration): build command `pnpm build`, deploy command `pnpm exec cf deploy --prebuilt` (replace the Wrangler default); set the `PUBLIC_*` build variables there. Not tested without an account.
- Without a terminal (CI), `cf deploy` stops with a conflict message if the Worker was changed outside the repo, for example in the dashboard. Review the difference, then rerun with `--force`. Whether `cf workers secrets update` also triggers it is untested.
- Live logs: `pnpm exec cf observability tail --worker <worker-name>`.
- `cf` sends anonymous usage telemetry; `CF_SEND_TELEMETRY=false` turns it off.
- Before the first deploy: `pnpm verify` green, `worker.name` renamed, secrets ready, custom domain attached in the Cloudflare dashboard and equal to `siteData.url`.
