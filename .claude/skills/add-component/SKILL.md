---
name: add-component
description: Scaffold a new Astro component with project conventions
---

Create a component following `.claude/skills/website-template/reference/components.md` (marketing bands: also `reference/sections.md` there).

1. Ask for the name (PascalCase), its folder under `src/components/` and its props, unless the request already says.
2. Scaffold it from the reference, then run `pnpm typecheck && pnpm lint` and view it in `pnpm dev`.

A component that submits data is a form: use the `add-form` skill.
