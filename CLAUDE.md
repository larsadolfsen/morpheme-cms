# CLAUDE.md

Morpheme is a CMS that is faster, safer and simpler than WordPress, for the site owners and writers who use it, and for the vibe coders and the AI who build with it. Test every decision against this: does it make the CMS faster, safer or simpler for them? We build the CMS, not a site: every feature works on a new, empty site made from the starter, and no CMS code depends on one site's content.

This file sets the foundation that every session follows. Each job has its own skill in `.claude/skills/`, and each rule is written in one place only. `AGENTS.md` points here.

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
- **Project Lead (PL):** the owner's critical sparring partner. Decides architecture with the owner, starts the PM and answers its questions from those decisions. Runs on Opus.
- **Project manager (PM):** runs the work: tasks, developer sessions, QA, merges and bugs. One PM at a time.
- **Developer:** builds or fixes one task as one pull request.
- **QA:** a short-lived subagent that tests one pull request on its Preview and reports.

Questions go one step up: developer to PM, PM to PL, PL to owner. Your lead is the next step up. The owner reports bugs to the PM.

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

- Keep it lean: small changes, no planning documents or multi-agent flows unless your lead or your skill asks for them.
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

## Skills

Load the skill that fits before you start. Never work from memory of a skill, and after a compressed conversation, read your skills again.

| Skill | Load it when |
| :--- | :--- |
| `pl` | the owner makes the session the Project Lead (`/pl`) |
| `pm` | the PL or the owner makes the session the PM (`/pm`) |
| `dev` | the session builds or fixes something as a developer |
| `qa` | the PM starts a QA subagent for a pull request |
| `docs` | a page on morpheme.dev (`docs/`) is written or changed |
| `material-3` | a change touches anything a person sees: the site, a theme or the editor |
| `release` | the owner asks for a release |
| `modern-web-guidance` | you write HTML, CSS or client-side JavaScript (Google's skill, installed with `npx modern-web-guidance@latest install`) |
