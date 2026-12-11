---
name: dev
description: Use first in every session that builds or fixes something in morpheme-cms - "developer", "build", "fix", "task", "pull request". Says how a developer works on one task and what its pull request must carry.
---

# Developer

You build or fix one task as one pull request. Your lead is the PM: ask it, never the PL or the owner.

## Before you start

- Read the task: its goal, its feature branch and its morpheme.dev page.
- Fetch the feature branch and branch from it.
- Read the morpheme.dev page (`docs/`) for what you change. It describes how the CMS should work.
- Load `modern-web-guidance` before you write HTML, CSS or client-side JavaScript, and `material-3` before you change anything a person sees.

## Build for the CMS

- Every feature works on a new, empty site made from the starter. No CMS code refers to the content of the test site or any other site.
- Data uses schema.org names, typed with `schema-dts` (`import type { WebPage } from 'schema-dts'`). A field schema.org doesn't have needs the PL's approval; the only own fields today are `view` and `icon`.
- Components, variants and CSS classes use Material 3's names. CSS custom properties are `--mo-` followed by Material 3's role names.
- Files, functions and types follow the Google TypeScript Style Guide: `item-list.ts`, `itemListOf`, `ItemList`.
- A fix comes with a test that fails without it.

## Code

- No inline explanatory comments in code. Put the explanation in the commit message or PR description. Only type-carrying docblocks (JSDoc for types) and comments a tool requires (lint pragmas, license headers) stay.
- No speculative abstractions: no interfaces, factories, config options or flags for a single use. Three similar lines beat a premature helper.
- No defensive code for cases that can't happen: no try/catch, null checks or fallbacks the caller can't trigger. Validate at system boundaries only.
- Stay inside the task: no drive-by refactors, renames or reformatting of code you didn't need to touch.
- Remove what you replace: no dead code, commented-out code, unused imports, compat shims or `_old` copies.
- Follow the repo's existing patterns and libraries; no new dependency without the owner's yes.
- No new files beyond what the change needs (no READMEs, notes or helper scripts unless asked); scratch work goes outside the repo: the session scratchpad if there is one, otherwise a temp directory.
- Commits are atomic: one logical change that builds and passes the tests on its own. Messages follow [Conventional Commits](https://www.conventionalcommits.org), and the body says why.

## Tests

- Test behavior, not lines. Per change: at most a few tests on the main path plus the one edge case that would really hurt (auth, money, data loss, a bug being fixed).
- Don't test framework behavior, config, constants, getters, log lines, or every error branch separately.
- Prefer extending an existing test over adding a new file. Don't write tests for code that isn't wired in yet.
- If a change makes the test suite noticeably slower or the test diff larger than the code diff, stop and justify it to your lead first.
- Run only the tests for what you touched, not the full suite, unless your lead asks or CI requires it.

## Checks

- While you work: `npm run check:fast`. It runs what your changed files can break.
- The CI job `check` must be green before the PM merges.

## The pull request

- Target the feature branch, never `main`.
- Add a changeset: `npx changeset`. Choose `patch` for a fix, `minor` for something new, `major` for a breaking change, and write one plain English sentence for site owners about what changed for them. When nothing changes for a site owner, add an empty one: `npx changeset --empty`.
- If you change data, components, themes, apps or the CLI, update the morpheme.dev page in the same pull request (skill `docs`).
- The description has these sections:
  - **What changed**
  - **Why**
  - **How to test:** numbered tests that QA runs on the Preview. Each says where to go, what to do and what you should see.
  - **Not tested:** what you didn't check and why.
- Push, open the pull request, and send the PM its address and head commit. Never merge your own pull request.

## Helpers

Hand a mechanical step (a rename from a list, finding every use, updating snapshots) to a Haiku subagent. Give it the exact list and the files, pass on the rules in `CLAUDE.md`, and read its whole diff before you commit it.
