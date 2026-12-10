# Build and checks

How the package builds, which checks exist, what CI runs at each level, and what to run before a push.

## Overview

`npm run build` builds the demo site with the editor in `.morpheme/demo/site/` [`package.json`, `scripts/demo-build.mjs`]. `npm run check` is the gate before a push. CI runs the same checks as jobs side by side, and its job `check` must be green before a merge [CLAUDE.md, *Before you push*; `.github/workflows/check.yml`].

## Specs

### The commands

| Command | What it does | Source |
| :--- | :--- | :--- |
| `npm run build` | Builds the demo over the starter in `.morpheme/demo/site/`. | `scripts/demo-build.mjs` |
| `npm run check` | `format:check`, `check:source`, `build`, `check:built`. The gate before a push. | `package.json` |
| `npm run check:source` | The static checks: language, Phosphor, M3 tokens and names, imports, CSS tokens, `mo-` names, token names and registry, Modern Web Guidance scan, editor colours, colour roles, Tailwind, colours, CSS values, density, release notes, `npm test`, types. | `package.json` |
| `npm run check:built` | `check:site-types` and `check:editor` on the built demo. | `package.json` |
| `npm run check:fast` | Runs only the checks the changed files can break and prints what it skipped. Not the gate. | `scripts/check-fast.mjs`, skill `checks` |
| `npm run check:screens` | Opens every editor screen on a phone and a computer. CI runs it as 8 shards. | `package.json`, `scripts/editor-screens.mjs` |
| `npm run check:screens:extra` | Single-purpose browser checks (save twice, unlisted, preview, image grid, popup focus, app kinds, test page, text measure, UI language). | `package.json` |
| `npm run check:m3-render` | Every marked sample of the UI components page against Material 3. | `package.json`, skill `checks` |
| `npm run check:demo`, `check:demo-editor` | The demo follows the editor's rules; its editor opens, saves and resets without sign-in. | `package.json` |
| `npm run check:starter` | Packs the package and builds the starter with it; `-- --smoke` runs the short version. | `scripts/check-starter.mjs` |
| `node --test scripts/pending-shared.test.mjs` | No pending I/O promise in a Worker's module memory. | CLAUDE.md, *Worker* |

A check that fails is fixed at its cause. Never skip, disable or loosen a check, and never add to an allowlist without the reason it asks for [skill `checks`].

### The checks that are not required

`check:a11y`, `check:keyboard`, `check:announce` and `check:contrast` are not required before a push or a merge, and CI does not run them. The WCAG units of `check:screens` run only with `WCAG_CHECKS=1`, which CI does not set. The base theme brings them back [CLAUDE.md, *Accessibility: not a rule until the base theme*; owner, 27 Nov 2026: "We agreed upon ignoring wcag until base theme!"].

### What CI runs

`.github/workflows/check.yml` runs on a pull request into `main`, a version line or `feature/**`, and on a manual dispatch with `level=full`. Its jobs:

| Job | What it does |
| :--- | :--- |
| `changes` | Classifies the diff: docs-only, starter and demo needed, the check level, the screens areas to run, what Prettier checks. |
| `build` | Builds the demo once; later jobs reuse it. |
| `static` | Prettier, language, changeset status, version rule, starter pin, `check:source`, `check:built`. |
| `screens` | The 8 shards of `check:screens`. |
| `screens-extra` | `check:screens:extra`. |
| `m3-render` | `check:m3-render`. |
| `demo` | `check:demo` and `check:demo-editor`. |
| `starter`, `starter-smoke` | `check:starter` in 4 shards, and its smoke run. |
| `release-gate` | Only on the Release PR: the build to release has run on staging. |
| `check` | The one required status. Green when every job that must run is green; a run replaced by a newer push is cancelled, not red. |

A docs-only pull request skips the heavy jobs. Docs-only paths are `.claude/skills/`, `docs/`, `.changeset/*.md` and the root notes `README`, `CLAUDE`, `AGENTS` and `SECURITY` [`scripts/ci-changes.mjs`, `DOCS_ONLY`].

### The check level

`checkLevel(base, headRef)` sets the level from the base branch [`scripts/ci-changes.mjs`]:

| Pull request into | Level | Jobs skipped |
| :--- | :--- | :--- |
| `feature/**` | `feature` | `screens-extra`, `demo`, `starter`, `starter-smoke` |
| a version line `0.*` | `line` | `screens-extra`, `starter` |
| `main` | `full` | `starter-smoke` |

A pull request from a `feature/*` head into a version line, the Release PR, an unknown base and any doubt are `full`.

### The daily full run

`.github/workflows/daily-full.yml` runs at 02:17 UTC. It dispatches `check.yml` at `level=full` on each `feature/**` head that has no `daily-full` commit status, at most 6 a day. Branches with an open pull request go first; a branch with no pull request and no push for 7 days is left out. The job `check` writes the commit status `daily-full` on the head it tested. It merges, publishes and releases nothing [`.github/workflows/daily-full.yml`, `scripts/daily-full.mjs`].

## Guidelines

- Run `npm run check` before the last push. Run `npm run check:fast` while you work.
- Run the screens units that cover what you changed, not the whole `check:screens`; CI runs it in shards. Run the whole one only when the screens harness itself changed, or a CI failure does not reproduce [skill `checks`, *What to run before a push*].
- A change to `theme/ui/`, `theme/styles/` or a part in `src/ui.tsx` also runs `check:m3-render` after `npm run build`.
- A change to `worker/*.js` runs `scripts/pending-shared.test.mjs`.
- A new screens unit goes in its area's file, `scripts/screens/<area>.mjs`, never in the runner or in `order.txt` [skill `developer`].
- A new check is added to `check:source` or to a CI job, and to this page, in the same pull request.

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: the checks run on the package and its demo; they hold for every theme and app that the package builds, and a site's own check is `npm run check` of the starter.
