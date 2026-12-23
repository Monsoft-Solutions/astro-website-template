---
name: issue
disable-model-invocation: true
description: Open a GitHub issue framed around the outcome (outcome-focused, no implementation details)
---

Create a GitHub issue that tells a coding agent **what** to accomplish and **why** — never **how**.

The downstream consumer of this issue is an autonomous coding agent. It will pick the libraries, files, and structure. Your job here is to capture intent, not design.

**Workflow:**

1. Confirm `gh` is authenticated and the repo has a remote — `gh auth status` and `gh repo view --json nameWithOwner -q .nameWithOwner`. If either fails, stop and tell the user.
2. Ask the user which kind of issue:
   - **feature** — a new capability or improvement (uses `.github/ISSUE_TEMPLATE/feature.yml`)
   - **bug** — something is broken from the user's perspective (uses `.github/ISSUE_TEMPLATE/bug.yml`)
3. Gather the fields by asking the user. Do **not** guess. For a feature:
   - **Problem**: who is affected, and what they cannot do today
   - **Wanted outcome**: observable, testable ("what is true when done", not "add a function in X")
   - _(Optional)_ **Anything else**: non-binding context, links, prior art

   For a bug:
   - **What happens** and **What you expected**
   - **Steps to reproduce** (numbered)
   - _(Optional)_ **Environment**

4. Before drafting, scan the user's input for implementation leakage and rewrite or push back if you find any of these red flags:
   - Names of libraries / packages ("use Resend", "switch to Zustand")
   - File paths or function names ("edit `src/utils/foo.ts`", "add a `formatX()` helper")
   - Architectural prescriptions ("split into a service layer", "make it a custom hook")
   - "Add a button that calls …" — that's a how. Reframe to "the user can …".

   When in doubt: ask "would this still be true if we built it a totally different way?" If yes, it's an outcome (keep). If no, it's an implementation detail (move to **Anything else** as non-binding, or drop).

5. Draft a short, specific title:
   - Feature: `[feature]: <user-visible outcome>` (e.g. `[feature]: visitors can subscribe to the blog via email`)
   - Bug: `[bug]: <symptom from user POV>` (e.g. `[bug]: contact form silently fails on slow connections`)

6. Show the user the full draft (title + body) and wait for explicit approval before filing. Never file silently.

7. File via `gh issue create`:

   ```
   gh issue create \
     --title "<title>" \
     --body "$(cat <<'EOF'
   <body>
   EOF
   )" \
     --label "enhancement"   # or bug
   ```

   Use a HEREDOC for the body. Match the field labels of `.github/ISSUE_TEMPLATE/<feature|bug>.yml`, in the same order, so the issue reads like the template was filled in.

8. Print the returned issue URL.

**Hard rules:**

- No implementation details in the problem or the outcome. They go under **Anything else** if they go anywhere.
- No labels invented on the fly — only `enhancement` or `bug` unless the user explicitly asks for more.
- Never auto-assign or auto-link to a milestone.
- If the user gives a vague request ("add search"), push back with one or two questions to learn the problem before drafting. A weak issue produces weak agent work.
