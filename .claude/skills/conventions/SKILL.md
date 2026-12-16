---
name: conventions
description: Use before you open a pull request, and when you review one - "conventions", "checklist", "before the PR", "review". The list a change must pass, with the check that enforces each rule.
---

# Conventions

## Morpheme is a CMS, not a site

- Never assume one site, one theme or one host. Any site made with Morpheme, with any theme and any app, must work.
- A choice of the starter, the demo or the base theme is never Morpheme's choice. Write "a site" or "a theme", never "the site" or "our menu", unless you mean one named site or theme.
- Docs and code describe what any site can do. Never write what one site's content or setup looks like into them.

## Interfaces

- Interfaces let the CMS and apps perform standardized actions. Each is a contract that the CMS defines and an implementation connects to.
- A developer extends Morpheme by implementing an interface, never by changing the CMS: a new sign-in option implements the sign-in interface, a new storage service the storage interface, a new host the deploy interface, and a backup destination the backup interface.
- Interfaces run in the CMS, in each site's own deployment, and apps connect to them there. The only thing Morpheme itself runs is the app store. The CMS talks only to the contract, and only the implementation knows the service behind it. Where a service needs no code of its own, like a backup destination, the implementation is a declaration in `app.json` and runs no code at all.

## Follow the documentation

- The documentation on morpheme.dev (`docs/`) is the rule. Follow it. A change to it needs a discussion with the owner first, with the reason, before you write it.
- Where the documentation is silent, follow these sources in this order: 1. Modern Web Guidance, 2. Material 3, 3. Material 2. A lower source never overrides a higher one.
- Accessibility is built into the base theme later. Don't add accessibility work to a change that doesn't ask for it.

Run `npm run check:fast` while you work, then go through this list before you open the pull request. The rules live in `CLAUDE.md` and the skills below, so this page only points to them. A rule marked **gap** has no check yet: you are the check.

| Rule | Where it's written | Checked by |
| :--- | :--- | :--- |
| Names follow Material 3 with the `mo` prefix: `md.comp.x` is `--mo-comp-x`, classes are `mo-…`; a name Material 3 doesn't have needs the owner's yes | skill `material-3`, [Material 3 pages](../material-3/references.md) | `check:m3-names`, `check:m3-tokens`, `check:token-names`, `check:css-tokens` |
| Data and database names (types, properties, tables, columns, API fields) follow [schema.org](https://schema.org): use an existing type or property where one fits; where none does, follow established best practice in schema.org's lowerCamelCase style, and note the choice in the pull request | `CLAUDE.md`, "Sources" and "Decisions not yet on morpheme.dev" | **gap** |
| Use Morpheme's components (`theme/ui`, `Site*`) wherever one exists; build your own only from them | `CLAUDE.md`, skill `material-3` | **gap** |
| Code follows Modern Web Guidance | skill `modern-web-guidance` | `check:web` |
| A theme or an app imports only the public specifiers | `lib/public-imports.mjs` | `check:imports` |
| Blocks share one model: `ItemList` with `componentType`, items as `ListItem`; no block with a model of its own | `docs/develop/blocks.md`, `.claude/decisions.md` | **gap** |
| No explanatory comments in code; the why goes in the commit message or the pull request | `CLAUDE.md`, "Code" | **gap** |
| No migrations, shims or backwards compatibility; remove what you replace | `CLAUDE.md`, "Code" | **gap** |
| Never bump the version; only the owner does. A changeset is `patch` only, or empty when nothing changes for site owners | `CLAUDE.md`, "Pull requests" | CI checks that a changeset exists; **gap:** that it is `patch` and that `package.json`'s version is unchanged |
| A component's test page goes in the demo build only, in the pull request that changes the component. The starter has none | `CLAUDE.md`, "Order of work" | `scripts/check-test-page.mjs` (in `check:screens:extra`) covers the core test page only; **gap** for the rest |
| Public pages (`docs/`, `llms.txt`) hold no deviation from Material 3 and no editor spec. Deviations go in `.claude/skills/material-3/deviations.md`, the editor spec in `.claude/skills/editor/` | skills `docs` and `material-3` | **gap** |
| A change to data, components, themes, apps or the CLI updates its morpheme.dev page in the same pull request | `CLAUDE.md`, "Pull requests" | **gap** |
| Tests: behavior, not lines; extend an existing test before you add a file | `CLAUDE.md`, "Tests" | review |
| Work lean: scripts over reading, few pull requests, short reports; check what exists before you ask or propose | `CLAUDE.md`, "Working style" | review |

## Before you open the pull request

1. `npm run check:fast` passes.
2. The branch is `feature/<name>` or a slice of it (skill `decompose`), and the pull request description has the four headings in `CLAUDE.md`.
3. Every row above holds for the diff. Read the diff once with the table open.
4. For every **gap** row you found broken, fix it. A gap that keeps coming back is a candidate for a new check: tell the owner, and never build the check inside an unrelated pull request.
