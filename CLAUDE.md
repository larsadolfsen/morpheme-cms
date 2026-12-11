# CLAUDE.md

Morpheme is a CMS that is faster, safer and simpler than WordPress, built for the people who write with it and for vibe coders and the AI they build with.

This file sets the foundation that every session follows. Each job has its own skill in `.claude/skills/`, and each rule is written in one place only. `AGENTS.md` points here.

## How Morpheme works

- **A CMS, not a site:** every feature works on a new, empty site made from the starter, and no CMS code depends on one site's content. No site runs Morpheme yet. The code on `main` still holds one site's assumptions, which the cleanup removes (skill `pl`): where the code and this section differ, this section wins.
- **One data layer:** content is stored once, as schema.org data with plain values. Our own fields are only `view` and `icon`.
- **Components are views:** cards, list, table, carousel, image grid, testimonials, price cards, steps, expand, posts and buttons are one block, an `ItemList`. Its `view` setting chooses how the items are drawn. All items share one shape, a component has no stored data of its own, and switching the view never drops data.
- **Themes change only the look:** every theme fills the same `--mo-` tokens, named after Material 3's roles.
- **morpheme.dev** (`docs/`) describes the CMS as it should be, for the components it has. It is the specification the code is cleaned up to.

Before you act on anything, check that it fits this section.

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
- **Project Lead (PL):** decides architecture, starts the PM and answers its questions. Runs on Opus.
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
