---
name: conventions
description: Use before you open a pull request, and when you review one - "conventions", "checklist", "before the PR", "review". The rules a change must pass, with the check that enforces each.
---

# Conventions

`CLAUDE.md` holds the rules. This page adds what needs more than a line and says which check enforces each rule. A rule marked **gap** has no check: you are the check.

## Rules

- **Morpheme is a CMS, not a site.** Never assume one site, one theme or one host. A choice of the starter, the demo or the base theme is never Morpheme's choice. Write "a site" or "a theme" unless you mean one named. Docs and code describe what any site can do.
- **The docs are the rule.** A change to morpheme.dev needs a discussion with the owner first, with the reason. Where the docs are silent, follow the source for the area (`CLAUDE.md`, Sources): Modern Web Guidance for code, Material 3 for UI, schema.org for data names. Accessibility is built into the base theme later: don't add it to a change that doesn't ask for it.
- **Only Morpheme's parts.** Components (`theme/ui`, `Site*`), `mo-` classes and `--mo-` tokens. Custom code is an active decision by the owner, asked first and named in the pull request.
- **The gateway** carries all communication between the CMS and outside sources. Each site has one, a working layer in its CMS that enforces permissions, secrets, logging and rate limits in one place, and an app never calls out or talks to the CMS directly: it uses `gateway.api.fetch` or the contract that fits. An app or connector fills in a contract to add a provider: a new sign-in option fills in the auth contract, a database the storage contract, a file service the media contract, an email service the email contract, a host the deploy contract, a backup destination the backup contract. Morpheme keeps no code for any provider. The gateway runs in each site's own deployment on any host, never on Morpheme's servers: the only thing Morpheme itself runs is the app store. A provider that needs no code, like a backup destination, is a declaration in `app.json`.
- **Report facts.** Say what you verified and mark inferences. Never attribute a decision to the owner unless he made it in this project: code comments and AI notes are not evidence.

## Checks

| Rule | Source | Checked by |
| :--- | :--- | :--- |
| Names are Material 3's with the `mo` prefix; a name Material 3 doesn't have needs the owner's yes | skill `material-3`, [Material 3 pages](../material-3/references.md) | `check:m3-names`, `check:m3-tokens`, `check:token-names`, `check:css-tokens` |
| Data and database names follow [schema.org](https://schema.org); where it has none, follow best practice in its lowerCamelCase style and note the choice in the pull request | `CLAUDE.md`, "Sources" | **gap** |
| Only Morpheme's components, classes and tokens | `CLAUDE.md`, "Code" | **gap** |
| Code follows Modern Web Guidance | skill `modern-web-guidance` | `check:web` |
| A theme or an app imports only the public specifiers | `lib/public-imports.mjs` | `check:imports` |
| Blocks share one model: `ItemList` with `componentType`, items as `ListItem` | `docs/develop/blocks.md` | **gap** |
| No explanatory comments, migrations or shims | `CLAUDE.md`, "Code" | **gap** |
| The version is unchanged and the changeset is `patch` or empty | `CLAUDE.md`, "Pull requests" | CI checks that a changeset exists; **gap:** `patch` and the version |
| A component's test page goes in the demo build only, in the pull request that changes the component | `CLAUDE.md`, "Order of work" | `scripts/check-test-page.mjs` covers the core test page only; **gap** for the rest |
| Public pages (`docs/`, `llms.txt`) call nothing a Material 3 deviation and hold no editor spec | skills `docs`, `material-3` and `editor` | **gap** |
| A change to data, components, themes, apps or the CLI updates its morpheme.dev page | `CLAUDE.md`, "Pull requests" | **gap** |

## Before you open the pull request

1. `npm run check:fast` passes.
2. The pull request targets a `feature/<name>` branch, never `main` unless it is the feature's own merge (skill `decompose`), and the description follows `.github/pull_request_template.md` with the checklist ticked.
3. Every rule above holds for the diff. Read the diff once with this page open.
4. A **gap** that keeps breaking is a candidate for a new check: tell the owner, and never build it inside an unrelated pull request.
