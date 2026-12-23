# Git

- Conventional Commits, enforced by `commitlint`: `type(scope): subject`, subject not upper-case. The scope is the area touched (`i18n`, `seo`, `forms`, …).
- One coherent change per commit, after verification passes.
- Stage files by path. Never stage `.env*`, `.dev.vars*`, `.design/`, `.playwright-mcp/` or other scratch files.
- Never skip hooks with `--no-verify`. If one fails, fix the cause and commit again.
- Ask before pushing, opening or merging a pull request, committing on `main`, rewriting pushed history, deleting branches or tags, or running anything that discards uncommitted changes.

To let Claude push and open pull requests without asking, say so in your own `CLAUDE.local.md` (gitignored).
