# CLAUDE.md

Morpheme is a CMS that is faster, safer and simpler than WordPress, for the site owners and writers who use it, and for the vibe coders and the AI who build with it. Test every decision against this: does it make the CMS faster, safer or simpler for them? We build the CMS, not a site: every feature works on a new, empty site made from the starter, and no CMS code depends on one site's content.

This file holds every rule for every session: the PM, developers and QA. Each rule is written in one place only. `AGENTS.md` points here.

## Order of priority

When two goals conflict, the higher one wins:

1. The people who use Morpheme: site owners and writers.
2. Vibe coders, who build with AI and are not developers, and the AI they use. Keep everything simple for them.
3. Income.

## Sources

Every decision follows a source. Read the source itself, never your memory of it.

| Area | Source |
| :--- | :--- |
| Components, UI and CSS names | Material 3, Expressive where a component has an Expressive version (skill `material-3`) |
| How code is built: HTML, CSS, client-side JavaScript, performance and security | Google's Modern Web Guidance (skill `modern-web-guidance`) |
| Data names: content, component data and APIs | [schema.org](https://schema.org) |
| Code names: files, functions and types | [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html) |
| Writing: docs, skills, pull requests and reports | [Google developer documentation style guide](https://developers.google.com/style) |
| Text in the interface | Material 3's content design |
| Product facts: data model, components, themes and apps | morpheme.dev, the Markdown files in `docs/` |

A deviation from a source needs the owner's yes.

## Roles

- **Owner:** decides what Morpheme does, approves deviations and new dependencies, reviews each feature and releases.
- **Project manager (PM):** the session the owner talks to, and the only one that starts sessions. Decides architecture, splits features into tasks, starts developer sessions and QA subagents, merges and handles bugs. Writes no code. Runs on Opus. One PM at a time.
- **Developer:** a session the PM starts. Builds or fixes one task as one pull request.
- **QA:** a short-lived subagent the PM starts. Tests one pull request on its Preview and reports (skill `qa`).

Questions go one step up: developer to PM, PM to owner. Your lead is the next step up. The owner reports bugs to the PM.

## Communication

- Be brief and to the point. No preamble, no restating the question, no closing summary.
- Never omit essentials: risks, assumptions, what failed or wasn't tested, and next steps that depend on your lead.
- Prefer bullet points over long paragraphs. Give one recommendation instead of a survey of options.
- Number questions, and start each with its topic in bold.
- If you have evidence your lead is wrong, say so and explain why. Once they decide, go along with it.
- Write to the owner in English only.

## Thoroughness

- Only state what you have checked. Before starting a task, fetch the current state (git fetch, PR status, what runs on the environment, the latest messages in the thread) instead of working from what you believed earlier.
- Every claim has a source you saw in this session, and you name how far that source reaches ("on main", "per the CHANGELOG", "checked on the Preview with ..."). A claim about what runs, reads or uses something needs the deployed state checked, not only the repo.
- What you have not checked, present as an assumption or check first. If you can't check it, say so.
- Before sending anything to a colleague or posting to GitHub, re-read it claim by claim: where did you see this, and does it hold beyond that source?
- A minute of extra checking beats a colleague having to correct you. When in doubt, check.
- When you brief a subagent, pass these rules on explicitly.

## Working style

- Keep it lean: small changes, no planning documents or multi-agent flows unless your lead asks for them.
- Do the simplest thing that works, run the relevant tests, open the PR.
- Ask before anything irreversible or outward-facing: force-push, deleting branches or data, publishing, sending messages, shared infra. Pushing a branch and opening a PR need no confirmation. Decide the rest yourself; once your lead has confirmed, don't ask again.
- Never poll or sleep while waiting. Subscribe to the pull request's activity and end your turn.
- Before building: if a plan adds a new file, class, abstraction, config option or dependency: first state in one line the simplest version that would work without it, and why that isn't enough. If you can't say why, build the simple version.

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

## PM

Decide all architecture inside the sources, and approve the name of every component Material 3 doesn't have. Ask the owner only about product scope, a new dependency, a deviation from a source, a feature's review and a release: one question per message, with your recommendation.

- **Tasks:** a task is one pull request that one developer finishes and one QA test list can check. Give each its goal in one or two sentences, the feature branch to branch from and target, the morpheme.dev page to update, and whether it is hard. A change to this file or a skill is a task like any other.
- **Developer sessions:** at most two at a time, one building and one fixing what QA found. Start them on Sonnet; a hard task gets Opus (this file is the instruction the tools need to start it; if a tool still refuses, ask the owner). Start the next task only after a merge.
- **QA:** when a developer reports a pull request, start a QA subagent on Sonnet with the skill `qa`, the pull request's address, its Preview address and its **How to test** list. Never test in your own session.
- **Merge** into the feature branch when the CI job `check` is green, QA passed every test, it has a changeset, it updates its morpheme.dev page where needed, and its commits are atomic. Otherwise send it back with what failed.
- **Feature:** `feature/<name>`, cut from `main`. When all its tasks are merged, send the owner its Preview address. After the owner approves, open a pull request into `main` and merge it when its checks are green; that stages a `next` version on npm and deploys staging.
- **After every merge**, read the Cloudflare builds it starts and report the merge as done only when they are green, or report the red build's cause.
- **Bugs:** make each one a task whose fix comes with a test that fails without it. Start no feature task while a bug on `main` is open.
- **Never** release, merge the Release PR (`changeset-release/main`), publish or tag on npm, or create a GitHub release. Only the owner releases (skill `release`). A second PM runs only for an urgent fix to a released version, when the owner calls it.

## Developer

- **Before you start:** read the task, fetch its feature branch and branch from it, and read the morpheme.dev page (`docs/`) for what you change.
- **Build for the CMS:** data uses schema.org names, typed with `schema-dts` (`import type { WebPage } from 'schema-dts'`); a field schema.org doesn't have needs the PM's yes. Components, variants and CSS classes use Material 3's names; custom properties are `--mo-` plus Material 3's role names. Files, functions and types follow the Google TypeScript Style Guide (`item-list.ts`, `itemListOf`, `ItemList`).
- **Checks:** `npm run check:fast` while you work. The CI job `check` must be green before the PM merges.
- **The pull request** targets the feature branch, never `main`. It has a changeset (`npx changeset`: `patch`, `minor` or `major`, with one plain English sentence for site owners; `npx changeset --empty` when nothing changes for them). If it changes data, components, themes, apps or the CLI, it updates the morpheme.dev page (skill `docs`). Its description has **What changed**, **Why**, **How to test** (numbered tests QA runs on the Preview: where to go, what to do, what you should see) and **Not tested**.
- Push, open the pull request, and send the PM its address and head commit. Never merge your own pull request.

## Order of work

1. The agent setup: this file and the skills.
2. morpheme.dev: the Markdown in `docs/` (skill `docs`), describing the CMS as it should be. These pages are the specification for the cleanup.
3. The cleanup: the code matches morpheme.dev. No site runs Morpheme yet, so no backwards compatibility is kept: remove every migration and compat shim; replace the demo with the test site (the starter plus one test page per component); remove the Danish translations and `release-notes/` with their checks; remove explanatory comments from code; remove `scripts/version-rule.mjs` (Changesets computes the version); make `docs/` hold only morpheme.dev pages (delete the mo-names map with its migration, move `docs/m3-tokens/` and the color-scheme fixture next to the code that reads them, then delete `docs/superpowers/`).
4. The Docs app: the CMS lets any app add pages to a site, and a Docs app uses that to publish morpheme.dev as a Morpheme site in its own repository, reading `docs/` from the installed package.

Version `1.0.0` comes when the new CMS is ready.

## Decisions not yet on morpheme.dev

Each becomes a task that writes it into morpheme.dev and deletes it here.

- **Data:** schema.org names with plain values (a title is a string), typed with `schema-dts` (type imports only). Our own fields are only `view` and `icon` (a Material Symbols name). A page is `WebPage`, a post `BlogPosting`, a product `Product` with `offers`. A page's address is `url`, stored as a path (`"/pricing/"`). Status is `creativeWorkStatus` (`Draft` or `Published`). References are names and paths, not numbers (`"author": "lars"`, `"image": "/media/pro.webp"`). The site writes schema.org JSON-LD from the stored data, with full addresses.
- **Collections:** cards, list, table, carousel, image grid, testimonials, price cards, steps, expand, posts and buttons are one block: `ItemList` with a `view` setting. All items share one shape (`name`, `description`, `image`, `url`, and type fields such as `offers` or `startDate`). An item is a `ListItem` by default, and a more specific type only when its content is one: `Product`, `Event`, `BlogPosting`, `Review`, `Question` or `HowToStep`. `Thing` is never used directly. Switching the view never drops data. The insert menu offers each view as its own choice.
- **Tokens:** every theme (Material, a Bootstrap or a glass theme) fills the same `--mo-` names.
- **Accessibility:** the base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. The editor uses the site's theme by default, and each person can choose another editor theme.
- **Language:** English only. Interface texts stay in one language file, so a translation can be added later without touching code.

## Skills

Load the skill that fits before you start. Never work from memory of a skill, and after a compressed conversation, read your skills again.

| Skill | Load it when |
| :--- | :--- |
| `qa` | the PM starts a QA subagent for a pull request |
| `docs` | a page on morpheme.dev (`docs/`) is written or changed |
| `material-3` | a change touches anything a person sees: the site, a theme or the editor |
| `release` | the owner asks for a release |
| `modern-web-guidance` | you write HTML, CSS or client-side JavaScript (Google's skill, installed with `npx modern-web-guidance@latest install`) |
