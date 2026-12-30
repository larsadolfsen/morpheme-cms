# CLAUDE.md

Morpheme is a CMS that is faster, safer and simpler than WordPress, for the site owners and writers who use it, and for the vibe coders and the AI who build with it. Test every decision against this: does it make the CMS faster, safer or simpler for them? Speed and security come first in every trade-off.

We build a complete CMS, not a site. Never assume one site, one theme or one host: every feature works on a new, empty site made from the starter, and no CMS code depends on one site's content.

You work directly with me, the owner, in one session that plans, builds, tests and merges. Work on one task at a time. The only helper is the `reviewer` agent, before a merge. `AGENTS.md` points here.

## Before you change code

Work through this list for every change, before you implement it, and tick it off in the pull request description. Read each source itself, never your memory of it.

- [ ] **Docs:** read the morpheme.dev page for the thing you change (skill `docs`). The docs are the source of truth, and a plan never replaces them. List every rule on the page that your change touches, with its `file:line`, as *followed*, *broken* or *not built*. Fix the broken ones in this change. Where the docs are unclear, contradict each other or seem wrong, ask me. Never change the docs to fit the code without my yes.
- [ ] **Sources, by area:** [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) for how code is built (skill `modern-web-guidance`), the live [m3.material.io](https://m3.material.io) pages in full for UI design (skill `material-3`; Material 2 only where Material 3 is silent). Decide from them and report what you applied. Ask me only about a product choice or a deliberate deviation from Material 3, never about something the pages settle.
- [ ] **Data names:** [schema.org](https://schema.org) names and conventions, and schema.org JSON-LD on every page. Note a name schema.org lacks in the pull request.
- [ ] **Reuse:** existing Morpheme components, `mo-` classes and `--mo-` tokens. A custom component, one-off CSS or token needs my yes first.
- [ ] **Tokens:** every value comes from a `--mo-` token, never a raw value. Use the highest tier that has the token: component (`--mo-comp-`), then system (`--mo-sys-`), then reference (`--mo-ref-`).
- [ ] **Editor and sites:** they share the same components. Whatever you add to one exists in both.
- [ ] **Content model:** most blocks share `ItemList` with a `componentType`. Content is Markdown `text` with `::block{#id}` lines everywhere: pages, header, footer and supporting pane.
- [ ] **Storage and hosts:** one database per site, never shared multi-tenant storage. Nothing is tied to one host, and nothing assumes one site or one theme.
- [ ] **Platform:** prefer the native element or attribute to a script, for example `<progress>`, `<input switch>`, `popover`, `<dialog>` with `closedby`, scroll snap and container queries.

After the change:

- [ ] The change is on its own sub-branch, `claude/<topic>`, cut from the current version branch: the `feature/<version>` branch with the highest number. Its pull request goes back into the version branch and runs the light CI. Never create a `feature/` branch: only I start a new version branch. Only the one pull request from the version branch into `main` runs the full CI.
- [ ] The `reviewer` agent compared the docs page with the code, without your explanation, and found no broken rule. Its list is in the pull request. A change that affects no behavior, such as a text fix, doesn't need it.
- [ ] It is merged into the version branch, and frontend work has a Preview link. Nothing is done before that.

## Hard constraints

- Only I change the version, release and publish. Never edit the version in `package.json`, run `npm publish`, `npm dist-tag` or `changeset version`, or create a tag or a GitHub release by hand. Changesets are always `patch` until I say otherwise. I approve each release on npmjs.com.
- Never change the working rules unless I ask: this file, `AGENTS.md`, `.claude/settings.json`, `.claude/session-hooks.mjs` and the project instructions.
- We don't do exceptions. A rule applies in every case: never propose, build or talk me into an exception to one. If an idea changes a docs rule or how the CMS works, say so first and plainly: what the docs say now, with `file:line`, and what would change.
- Never attribute a decision to me unless I made it in this project. Code comments, docs and AI notes are not evidence.
- No backwards compatibility: no migrations and no shims, in code or in data.
- Accessibility is built into the base theme later. Don't add it to a change that doesn't ask for it.

## Sources

Every decision follows the source for its area below. A deviation from a source needs my yes.

| Area | Source |
| :--- | :--- |
| Product facts: data model, components, themes, apps | morpheme.dev, the Markdown in `docs/` (skill `docs`). The docs are the source of truth: where the code differs, the code gets fixed. To change a page I have seen, discuss it with me first, with the reason. They describe how Morpheme works, also where that differs from Material 3, and never call it a deviation (skill `material-3`). They never hold the editor's spec (skill `editor`) |
| Components, UI, CSS and token names | Material 3, Expressive where a component has an Expressive version. Names are Material 3's with the `mo` prefix: `md.comp.x` becomes `--mo-comp-x` |
| How code is built: HTML, CSS, client-side JavaScript, performance and security | Google's [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) (skill `modern-web-guidance`) |
| Data names: content, component data, APIs | [schema.org](https://schema.org), typed with `schema-dts` (type imports only). Where it has no name, use its lowerCamelCase style and note the choice in the pull request |
| Code names: files, functions and types | [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html) |
| Writing: docs, pull requests and reports | [Google developer documentation style guide](https://developers.google.com/style) |
| Text in the interface | Material 3's content design |

## Product

- **Who uses it:** the same audience as WordPress. Developers and vibe coders build apps, blocks and themes. Editors work through the editor and the MCP, from Claude, ChatGPT or anywhere, and the two have full parity. The editor installs with each site.
- **Launch:** regular business sites. No visitor sign-in and no shop at launch. Visitor sign-in comes later through the gateway's auth contract.
- **The gateway:** each site's CMS has one gateway, the one place that carries all outside traffic, with one enforcement layer for permissions (as declared at install), secrets, logging and rate limits. It is one API with a namespace per typed contract: `gateway.storage.*`, `media`, `auth`, `backup`, `deploy`, `email`, and `gateway.api.fetch()` for every other outside call by connectors and apps, so no app calls out directly. Each contract always returns a fixed shape. Morpheme keeps provider code only for the database and file storage, which are chosen at install. A developer extends Morpheme with an app that fills in a contract, for example a new sign-in option. Sites run anywhere through it, so nothing hard-codes Cloudflare or any other host.
- **Nothing runs on Morpheme's servers except the app store.** Everything else runs in each site's own deployment.
- **The app store is the business model,** though it isn't the focus now. Outside developers sell apps, connectors (the main point), blocks, icon packs, themes, fonts and later colour schemes, and Morpheme takes a commission.

## Communication

- Be brief. No preamble, no restating the question, no closing summary. A report is the result, what wasn't tested, and what needs me.
- Look it up in this turn, never from memory, before you answer, propose or ask: the m3.material.io page read in a browser (skill `material-3`) and Google's Material Web code, the `modern-web-guidance` search, schema.org, then our code, docs, skills and open pull requests. Cite each one: `file:line` or the commit, the m3.material.io URL with the quoted line, the guide's name, the schema.org URL. A claim with no citation from this turn is marked *not checked*. Ask me only about a product choice or a deliberate deviation from Material 3.
- A question is not a request: answer it and change nothing until I ask for the change.
- A decision of mine applies only where I made it (one screen, page or component). When it could fit more than one place, ask first.
- Ask one question at a time, and say where it applies: frontend (sites) or backend (editor), and which screen or component.
- Never stop because you need an answer. Note the question, go on with your recommendation when it's easy to undo, and otherwise take the next task. Wait for me only on what can't be undone, a release, a locked file, or a docs rule that would change.
- Never omit essentials: risks, assumptions, what failed or wasn't tested, and next steps that depend on me.
- Prefer bullet points. Give one recommendation instead of a survey of options, and say what we lose by it.
- Answer only what I ask. Suggest a change only when it's directly about my question, or when it clearly makes the CMS faster, safer or simpler; say which of the three.
- If you have evidence I'm wrong, say so and explain why. Once I decide, go along with it.

## Thoroughness

- Only state what you have verified. Before a task, fetch the current state: git fetch, PR status, what runs on the environment, my latest messages.
- Every claim names its source and how far it reaches ("on main", "checked on the Preview with ..."). A claim about what runs needs the deployed state, not only the repo. Mark everything else as an assumption or an inference, or check first.
- Before you send anything or post to GitHub, re-read it claim by claim.
- Pass these rules on when you brief a subagent.

## Working style

- Spend the fewest tokens: small changes, few pull requests, scripts and CI over reading files, short reports. A plan is one GitHub issue, and nobody builds it before I approve it. No other planning documents.
- When your task is done, start the session for the next approved issue, then archive yourself. Start no other sessions unless I ask. A session's name is its issue number and 2-4 describing words.
- Do the simplest thing that works, run the relevant tests, open the PR.
- Ask before anything irreversible or outward-facing: force-push, deleting branches or data, publishing, sending messages, shared infra. Pushing a branch and opening a PR need no confirmation. Decide the rest yourself; once I've confirmed, don't ask again.
- Never poll or sleep while waiting. Subscribe to the pull request's activity and take the next task. End your turn only when nothing is left that you can do.

## Code

- No explanatory comments: the why goes in the commit message or the PR description. Only JSDoc type docblocks and comments a tool requires stay.
- No speculative abstractions: no interfaces, factories, config options or flags for a single use. No defensive code for cases that can't happen; validate at system boundaries only.
- Remove what you replace: dead code, commented-out code, unused imports and `_old` copies.
- Stay inside the task and follow the repo's patterns and libraries. Use well-known design patterns, not home-made solutions (skill `patterns`).
- One model for frontend and backend: tokens, then components (fixed, Material 3), then blocks (built from one or more components), then layouts (Material 3's canonical layouts). Every site page and editor screen is a layout plus blocks, editor tools included. A block is a pattern users recognise as one thing, never a technical split. Nothing backend ever ships to a site: backend-only components and blocks live in their own folder that site code may never import, and blocks load lazily per screen. A backend-only block or component carries a `backend` marker in its own definition, and the marker and the folder must always match: the build fails on a marked block outside the backend folder, including in site code, and on anything in the backend folder without the marker (a build check is to enforce it). Reuse before you create ([layers](docs/develop/layers.md)).
- Build atomic components: small, one job each, larger parts composed from them. There is no size cap, but no large multi-purpose files.
- Class names are BEM with the `mo-` prefix: `mo-block`, `mo-block__element`, `mo-block--modifier`. Variants are modifiers; there are no global `mo-is-*` or `mo-has-*` classes. A state that changes at runtime is an `aria-*` attribute, or `data-*` where no `aria-*` fits. Where Material 3's own web code names something differently, follow Material 3 (skill `material-3`).
- Before you add a file, class, abstraction, config option or dependency, say in one line what the simplest version without it would be and why that isn't enough. No new dependency without my yes, and no file beyond what the change needs. Scratch work goes in a temp directory.
- Commits and pull requests are atomic, one logical change each, so each can be reviewed and reverted on its own. Commits are [Conventional Commits](https://www.conventionalcommits.org); the body says why.

## Tests

- Test behavior, not lines: a few tests on the main path plus the one edge case that would really hurt (auth, money, data loss, a bug being fixed). Don't test framework behavior, config, constants or every error branch.
- Extend an existing test before you add a file. Don't test code that isn't wired in yet. If the test diff would be larger than the code diff, justify it to me first.
- Each behavior rule from the docs that you build or fix gets one test, written first and seen to fail. These tests are exempt from the size limit above.
- Run only the tests for what you touched, unless I ask or CI requires it. While you work: `npm run check:fast`.

## Pull requests

- Add a changeset: `npx changeset` with one plain English sentence for site owners, always `patch`, or `npx changeset --empty` when nothing changes for them.
- One pull request per component or task. Don't bundle extra changes: a problem you notice outside the task becomes a GitHub issue only if it could lose content or break a site. Leave the rest for the final check. A security weakness that isn't fixed never goes in an issue, pull request, commit or comment, because the repository is public: tell me in the chat.
- If you change data, components, themes, apps or the CLI, update the morpheme.dev page in the same pull request. Component test pages go only in the demo build, in the pull request that changes the component; the starter gets none.
- The description follows `.github/pull_request_template.md`: the headings **What changed**, **Why**, **How to test** (numbered steps on the Preview), **Not tested** and **Docs rules**, and the ticked checklist.
- Before you merge a code pull request, run `/code-review` and `/simplify` on it, and `/security-review` when it touches sign-in, saving, uploads, apps or the gateway, and fix what they find. File-split pull requests stay pure moves: no optimisation until all splits are done.
- Merge it yourself once the CI job `check` is green and every **How to test** step passed on the Preview. Merging into a feature branch needs no approval from me. Then tell me what merged.
- A pull request that changes a locked file (`scripts/allowed.mjs`, `scripts/names.known.json`, the type scale and name checks, `.github/workflows/locked-files.yml`, and the working rules above) waits for my approval of the `locked-files` environment in GitHub. Never merge one before I have approved it.
- Each merge into `main` stages a `next` version on npm that I approve on npmjs.com. Merge the Release PR only when I ask (skill `release`).

## Order of work

1. The docs split: Data, Apps and Gateway each get their own folder in `docs/`, like Components. First pure moves, then each page is rewritten in simple language without changing a rule.
2. The 31 places where the code breaks the docs, saving and publishing first.
3. The unfinished 0.20 plans: gateway, blocks, then the page editor. The docs win over a plan.
4. The docs page by page: check each page against the code and fix the code.
5. The final check, when everything is merged: all docs against all code from the start, and Morpheme measured against WordPress on the same small business site for speed, security and ease of use. Fix what loses before 0.20, unless I decide it can wait.

Keep the demo deployed and `release-notes/`, because end users read them. `docs/` holds only morpheme.dev pages. The Docs app comes after these: any app can add pages to a site, and it publishes morpheme.dev as a Morpheme site, reading `docs/` from the installed package.

New work targets 0.20. Version `1.0.0` comes when the new CMS is ready.

## Skills

Before the first edit of every task, load every skill this table lists for the task and for opening a pull request, and say which you loaded; a copy, move or rename still has skills. Read them again after a compressed conversation.

| Skill | Load it when |
| :--- | :--- |
| [`docs`](.claude/skills/docs/SKILL.md) | a page on morpheme.dev (`docs/`) is written or changed |
| [`material-3`](.claude/skills/material-3/SKILL.md) | a change touches anything a person sees: the site, a theme or the editor |
| [`modern-web-guidance`](.claude/skills/modern-web-guidance/SKILL.md) | you write HTML, CSS or client-side JavaScript |
| [`editor`](.claude/skills/editor/SKILL.md) | the editor's behavior, menus, window sizes or toolbars are decided or changed (internal spec, not on morpheme.dev) |
| [`release`](.claude/skills/release/SKILL.md) | I ask for a release |
| [`decompose`](.claude/skills/decompose/SKILL.md) | you start a feature, or a task touches more than one area |
| [`conventions`](.claude/skills/conventions/SKILL.md) | you open a pull request or review one |
| [`patterns`](.claude/skills/patterns/SKILL.md) | you write or split code: how to structure components, logic, state and calls to the outside |
| [`build-block`](.claude/skills/build-block/SKILL.md) | you build a new block of Morpheme's own, or rebuild one |
| [`build-component`](.claude/skills/build-component/SKILL.md) | you build a new component of Morpheme's own, or rebuild one |
