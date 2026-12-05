# CLAUDE.md

**Morpheme is a blazingly fast and user-friendly CMS built for modern coding** (owner, 19 Nov 2026). Weigh every choice against it, in
this order (owner, 27 Nov 2026: "First user > developers/llms > income"): first the people who use it (site owners and writers), then
vibe coders, people who build with AI and are not developers, and the AI they use (owner, 27 Nov 2026: "Vibe coders are not developers!
This means it must be simple for them"), then income.

The rules every agent session in `@morphemecms/cms` follows. `AGENTS.md` points here. No rule lives in a `README.md`.

Rules that only some tasks need are skills in `.claude/skills/`. Load the one that fits before you start; each rule lives in one place
only, so never work from memory of a skill.

| Skill | Load it when |
| :--- | :--- |
| `developer` | you start any task in this repository as a developer session (build, fix or docs): it comes first and says which of the other skills to load |
| `changesets` | you open a pull request: its changeset, which level the base branch allows, the version lines, and the line's one version (`0.20.0`) |
| `release-notes` | a change is something a site owner sees, or a note, an edition or a version's notes are written or fixed |
| `checks` | you choose which checks to run before a push, or a CI job fails |
| `qa` | the PM starts a QA session to test a pull request or a version on its Preview, or a spec or pull request gets its test list |
| `junior-developer` | a developer session hands a mechanical step (a rename from a map, snapshots, finding every use) to a Haiku helper |
| `material-3` | a spec or a change touches anything a person sees (the site, the theme, any editor screen, the page and post editor included), or deviates from Material 3 |
| `pm` | the owner makes the session the project manager (`/pm <version>`), or the orchestrator merges while no PM runs |
| `architect` | the owner makes the session the Architect (formerly the CTO), or asks where the product, the code, the process or the roadmap should go next |
| `theme` | you build, change or check a theme (Material, Venus, a store or a site's theme) |
| `release` | the owner says `/release`, or asks to release, publish to `latest` or ship a version |

## Before you act

These rules gate every action of every session. Check them at the moment you act.

1. **Say what needs to be done, then wait** (owner, 2 Dec 2026: "I think both you and the pm need to reply to me your understanding of
   my words before you act on them"; "do not reply with its reading of my words, but with its understanding of what needs to be done").
   When the owner writes something, reply with what needs to be done: the result and the steps. Where it touches what people see on
   the site or in the editor, read what Material 3 prints for it first and say it. Do not repeat or paraphrase the owner's words. Act
   (an edit, a plan, a merge, a session, a message, an investigation) only after the owner's yes. Never guess what the owner meant.
2. **A bug report: ask before you look** (owner, 2 Dec 2026: "You don't know what the bugs are"). Ask what the bug is: where, what
   happens and what should happen. Read no code and start no session before the answer.
3. **Never ask what Material 3 or the order of priority answers** (owner, 15 Nov 2026: "stop asking me all the questions you can answer
   yourself"; 27 Nov 2026: "we follow md3. How many times do I need to say it?"). Apply the answer and say what you did. Asked "What do
   we comply with?", the answer is Material 3 (owner, 2 Dec 2026).
4. **After a compression, reread your skills** (owner, 2 Dec 2026). A session whose conversation was compressed (it starts with a
   summary of the earlier conversation) reads its role skill again, then each skill it had loaded, before its first reply or action.
   Never work from the summary's memory of a skill. The Architect and a PM do not carry on after a compression: they hand over to a
   new session (skill `architect`, *Before you act*, rule 4; skill `pm`, *The PM's status and handover*).

### The order of priority

Owner, 2 Dec 2026: "We have md3 as priority 1 until we create the base theme".

Owner, 15 Nov 2026: "Priority: 1 Modern web, 2 MD3 Expressive, 3 MD3, 4 MD2 with MD3 styling, 5 self-made. Remember the priority and
stop asking me all the questions you can answer yourself. The fifth priority is self-made and that is a decision I need to take."

1. Until the base theme (roadmap 0.27.3), where two conflict, the lower number wins: 1 Material 3 Expressive (where a component has
   an Expressive variant; `material-3` rule 4), 2 Material 3, 3 Material 2 with Material 3 styling, 4 self-made. Material 3 decides
   how things look, behave and are named.
2. Chrome's Modern Web Guidance is how the code is built: markup, native browser features, performance and security (owner, 15 Nov
   2026: "We follow the best practices in modern web from Google"). It fills what Material 3 does not print and is no rank in the
   order. Where it clashes with what Material 3 prints, Material 3 wins and the session tells its PM what was given up. At the base
   theme, Modern web's accessibility comes back above the look, with WCAG 2.2 AA.
3. Every session decides with this order itself.
4. Only a self-made solution (priority 4: nothing from 1 to 3 covers it) is the owner's decision, asked once with the evidence and a
   recommendation.
5. A real deviation from 1 to 3 is recorded in `docs/material-deviations.md` (skill `material-3`).

## How we work

### Reports to the owner are short

A few lines, English only: what changed and what the owner has to do or decide. No long explanations, tables or lists of every step;
the owner asks when more is wanted. Questions are numbered (owner, 22 Nov 2026: "Number questions remember that"), each starting with
its topic in bold, as in "1. **Library text.** Should …" (owner, 26 Nov 2026: "Always start these questions with the topic in bold").

A Preview's editor opens without sign-in (the demo editor, `scripts/demo-editor.mjs`; saves stay in the browser), so a Preview link can
be sent for an editor change too.

### A brainstorm session never codes

When the owner says a session is a brainstorm, it writes no code: no edits to source, styles, tests, scripts or content, no builds and
no checks. It talks, asks, reads the real sources (for Material 3 the actual pages) and writes plans and specs in `docs/superpowers/`
only. "Let's build", "continue" and "work on" are not a go-ahead: it asks once whether to build, and builds only when the owner says so
in plain words. The plans go to the PM.

### The flow

Every change goes branch → feature → `next` → live (owner, 19 Nov 2026), one feature at a time
(`docs/superpowers/plans/2026-11-18-release-per-feature.md`), and is seen at each step:

- **A branch** on its own demo Preview.
- **A feature** (`feature/<name>`, cut from `main`, its pull requests merged into it) on the demo, `morpheme-demo`, where the owner
  reviews it. The owner sets the demo's production branch in Cloudflare to the feature being built; the demo never shows the live site.
- **`next`**: the feature merged into `main`, on `morpheme-staging` as the test version from npm, with real sign-in and saving.
- **Live**: a release on the sites (`latest`).

A single fix skips the feature and goes as one pull request into `main`. Nothing is released that staging has not run (skill `release`).

**A feature on the one before** (owner, 2 Dec 2026: "Yes, one Sprint at a time"). When the owner says so, a feature is cut from the
feature before it instead of `main` (0.19.9 from `feature/0.19.8`). Every later change to the earlier feature is merged into it the
same day, as a step of its own; it reaches `main` only after the earlier feature is released; until the earlier one leaves the demo,
its batches are reviewed on its branch Preview. Its batches still run one at a time.

**One release per line** (owner, 22 Nov 2026: "we only do 19, 20, 21, etc."; `docs/superpowers/plans/2026-11-22-one-release-per-line.md`).
From 0.20 a line is released once, as `0.N.0`. Its features are batches: each goes through the demo, `main` and staging, where the owner
approves it, before the next starts; only the whole line goes live. The one exception is an urgent fix for a bug that breaks a live
site, released as `0.N.1` from `hotfix/0.N`, only when the owner calls it in words.

The repository has only `main`, the Release PR's branch, the feature branches being built, `hotfix/0.N` while an urgent fix is open,
the branches of open pull requests and `screenshots` (owner, 21 Nov 2026). A session makes no other branch (screenshots go into
`screenshots`, skill `developer`).

### Only the owner releases a new version

No agent releases `@morphemecms/cms`, and no agent takes a step towards a release without the owner's explicit yes in the conversation:

- Never merge the Release PR (*Release @morphemecms/cms*, branch `changeset-release/main`) and never run `/release` on your own.
- Never approve, publish, re-tag or reject a version on npmjs.com (`npm publish`, `npm dist-tag`, the staged-packages page).
- Never create a version tag or a GitHub release, run `release:version`, or edit `CHANGELOG.md` by hand. The `version` in
  `package.json` is set once, by the first pull request of a feature or fix, to the version it will be released as, so the demo shows
  it (owner, 19 Nov 2026; `docs/superpowers/plans/2026-11-19-version-at-feature-start.md`).
- Never release what has not been seen on staging (owner, 18 Nov 2026). The exact build that would be released must have run on
  `morpheme-staging` before anyone asks the owner for a release; a Release PR whose version was never seen there is never merged, even
  with an earlier yes (skill `release`, Phases 1 and 2).

Merging an ordinary pull request into `main` only stages a test version under the npm tag `next`, which the owner also decides about.
An agent that thinks a release is due says so and waits. On `/release`, the session loads the `release` skill and follows its phases
in order.

### Pull requests go to the PM

Each version being built has a PM session (skill `pm`), named by the owner: a line (`/pm 0.20`) or an urgent fix (`/pm 0.20.1`). It
merges the pull requests of its own version only, never anything of another version, except releases (owner, 20 Nov 2026), in this
repository and in `morpheme-staging`, `morpheme-appstore` and `morpheme-apps`. The owner does not merge and is not asked to.

Every other session loads the `developer` skill first and:

- opens its pull request with a changeset (skill `changesets`) and gets its `check` job green;
- pushes when its PM says "your slot", which carries the owner's permission (owner, 20 Nov 2026: "The pm has my permission to tell Dev
  sessions to push");
- has a **How to test** section, which a QA session runs on its Preview before the merge (skill `qa`);
- reports the link and head sha to the PM, and never merges its own pull request or asks the owner to.

If a pull request waits and no PM seems to run, the session tells the owner, who starts one. While no PM runs, the orchestrator (the
owner's "To do list" session) may merge the pull requests of the sessions it started, by the rules in the `pm` skill.

### Nothing is ready while a build is red or unchecked

Owner, 19 Nov 2026, after a merge was called done while staging's build failed: whoever merges checks every Cloudflare build that merge
starts (the demo, `morpheme-staging`, the store, the sites on `next`) and reports the merge as done only when they are green. No session
says something is ready, or gives a next step towards a release, without having read the newest of those builds; a red one is reported
with its cause (skill `pm`, *Cloudflare builds*).

### Roles

- **The owner** decides what the product does and how it looks, releases, new components and self-made solutions.
- **The Architect** (skill `architect`) plans with the owner (specs, plans, the roadmap, skills, `CLAUDE.md`), starts PM sessions and
  answers questions from the owner and the PMs, the PMs' architectural questions included. It is not involved with development, writes
  no code, reviews no pull request, and never pushes or merges: it sends its text to the PM (owner, 24 Nov and 2 Dec 2026).
- **The PM** (skill `pm`) runs the work of one version: sessions, merges, CI and the bugs the owner discusses with it. It runs only as
  Sonnet with effort high (owner, 24 Nov 2026: "PMs may only run as sonnet high"). It sends the Architect questions, never status
  updates (owner, 26 Nov 2026), and every architectural question (owner, 2 Dec 2026).
- **Developer sessions** (build, fix or docs) load the `developer` skill first and ask their PM, never the Architect or the owner.
- **An orchestrator** breaks a task down, delegates it to Claude subagents (the first choice when the task needs the repo's rules) or,
  for mechanical code with a precise specification, to the Developer (Ollama, `qwen3.8:27b` at `http://127.0.0.1:11434`, local only),
  then reviews, tests and integrates. Claude in the cloud (claude.ai/code) runs when the PC is off and uses subagents for code.

## The repository

### This is the CMS, not the store

Two repositories must **never** be confused:

- **`morpheme-appstore`** is the store: a Cloudflare Worker that works as a private npm registry (D1 for metadata, tokens and keys, KV
  for tarballs), for distribution and licenses. No CMS logic, Astro code or themes.
- **`morpheme-cms`** (this one) is the CMS product, `@morphemecms/cms`: the Astro editor, the CMS core, the default theme *Material*
  (Material Design 3) with its blocks and components, the site's Worker, the starter and the demo. It is published on npmjs.com as a
  public package (`.github/workflows/publish.yml`).

This repository is the only source of the CMS (since 2026-11-05). `morpheme-website` installs `@morphemecms/cms` from npm and has no
`packages/editor/`; its check fails if that folder comes back. Every change to the editor, the theme, the Worker, the starter or the
demo is a pull request here.

### Key folders

- **`theme/`**: the default theme *Material*. `theme/styles/`: the rules that use the tokens (`ui.css`, `blocks.css`, `global.css` …);
  every custom-property declaration is in `theme/styles/tokens/` (`docs/theme-token-files.md`). `theme/ui/`: M3 UI components.
  `theme/blocks/`: the default blocks' look (`View.tsx`, CSS).
- **`src/` and `pages/`**: the editor. `src/`: React UI, screens, fields, state (`store.ts`), live preview (`pagePreview.tsx`), block
  registry (`blocks.ts`), the start screen's widgets and dashboard (`DashboardGrid.tsx`, `DashboardEdit.tsx`, `widgets/`). `pages/`: the
  admin interface's Astro pages and routing.
- **`lib/`**: helpers shared by the editor and the site (block parsing `blocks.mjs`, image cropping `crop.mjs`, status, dates, video).
  The app sandbox (contract 4): `app*.mjs`, `reads.mjs`, `afterBuild.mjs`, `sandboxHooks.mjs`, `contentColors.ts` and `lib/sandbox/`
  (the QuickJS runner is the security boundary); an app's places and build problems show on its page (`src/AppPlaces.tsx`,
  `src/AppProblems.tsx`, `worker/app-problems.js`).
- **`worker/`**: the site's Cloudflare Worker (login and session, GitHub commit proxy, R2 backup, redirects, scheduled tasks).
- **`bin/`**: the `morpheme` CLI (image processing, build hooks, validation).
- **`demo/`**: a made-up site laid over the starter, which the CMS is developed and checked with and the themes' images are taken of.
  `npm run build` (`scripts/demo-build.mjs`, not in the package) builds it in `.morpheme/demo/site/`; `wrangler.jsonc` puts it on the
  Worker `morpheme-demo`. Each branch gets its own Preview (`npx wrangler preview`), whose address Cloudflare writes on the pull
  request; login and save do not work there. The demo's Blocks are an index (`/blocks/`) and one page per main component or special
  block (`/blocks/<name>/`, the file `demo/src/content/pages/blocks-<name>.md`; the list and its rules are in
  `scripts/demo-blocks.mjs`).
- **`starter/`**: what a new site starts with (the *Deploy to Cloudflare* button).
- **`release-notes/`**: owner-facing release notes in English and Danish (skill `release-notes`).
- **`.changeset/`**: one changeset per pull request (skill `changesets`).

### The standard blocks

The blocks every site has without an app: `buttons`, `cards`, `carousel`, `cookies`, `expand`, `imagegrid`, `list`, `notice`, `posts`,
`pricecards`, `steps`, `table`, `testimonials` and `video`. Each has its contract (type, fields, rules, texts, `viewOf.ts`, `load.ts`)
in `src/standard/<type>/`, its look (`View.tsx`, CSS) in `theme/blocks/<type>/`, and one page on the demo (`/blocks/<type>/`).
Check lists are typed in the text, and the checklist and hero blocks are gone. The list is `editorBlocks()` in
`scripts/demo-blocks.mjs`; a pull request that adds or removes a block changes this paragraph. A theme styles every one of them; an app
brings its own blocks, never a new standard one.

### Before you push

Run `npm run check`. CI (`.github/workflows/check.yml`) runs the other checks as jobs side by side; its job `check` waits for them all
and must be green before a merge. Which checks to run locally: skill `checks`.

## Rules for code

### Material 3 everywhere

Owner, 26 Nov 2026: "Everything in the editor should follow md3". The site, the theme and every editor screen, the page and post editor
included, follow what m3.material.io prints, read from the real pages, never from memory; the page and post editor's remaining
deviations end in batch 9 of 0.19.8's task 13 (`plans/2026-11-25-0-19-8.md`). Load the skill `material-3` before a spec or a change
that touches a part a person sees. An older decision, spec or rule that differs from what M3 prints does not carry over (owner, 21 Nov
2026): M3 wins, and the session reports the old source (`material-3`, rule 6). This ends the exceptions of 13 and 21 Nov 2026.

### No backwards compatibility, no fallback

Owner, 3 Dec 2026: "We have no live sites running on the cms", "no fall back in code eg aliases", "we are trying to build a solid foundation
with clean code". Until 0.20 Safe updates is released (owner, 4 Dec 2026; from 0.20.0 the contract only grows and the previous one is
supported), a change replaces the old way everywhere in the same pull request and leaves nothing behind for the old one:

- no alias, former name or second name for a component, prop, export, class, token, id or keyword;
- no `var(--mo-…, <fallback>)`: each `--mo-` token is declared in its token file (`docs/theme-token-files.md`, *Adding a token*) and
  read with no fallback;
- no migration, rename map or reader for an older form of content, settings or code;
- the demo, the starter and the owner's own themes and apps (Venus, the store apps, *Sara*) are changed to the new way in their own
  repositories, never kept working by the CMS.

What is still in the code goes in 0.19.10, *Clean foundation*.

### One theme for the site and the editor

The site and the editor (`/editor/`) use **exactly the same theme** (`theme/styles/global.css`, MD3 tokens, typography and UI
components). The editor has no font or style system of its own: everything inherits the theme's tokens, surfaces and fonts.

### Colours in editor-drawn block parts

Colours in the editor's block parts (`src/editor.css`, `src/Inline*.tsx`) come only from the theme's context tokens, the `--mo-*` roles and
`currentColor`: never a fixed value, and a mix only in a token's declaration, as M3's pair of a colour and an opacity token (*Every value is
a token*). A section on Primary, Secondary or Tertiary is painted with M3's container of its colour, with the container's on-colour for text
and icons. The remap is in `theme/styles/tokens/material/sys.css` (the site's `.mo-text-section` with its `mo-is-<color>` kinds, the
editor's `[data-section-color]` nodes), so a part that uses the normal tokens follows every section colour by itself. `npm run
check:editor-colors` fails on a fixed colour (its allowlist gives the reasons), `npm run check:color-roles` on a mix outside a token's
declaration or not of an M3 pair, on a `color-mix()` in a property that paints (`paint-mix`), or a role declared as anything but another
role (its allowlist, `scripts/color-roles.allow.mjs`, only shrinks), and `check:screens` checks text, placeholder, slot icons and outline of
every entry of `inlineBlocks` on every section colour.

### Every value is a token

Owner, 4 Dec 2026: "Everything must come from a token. If there is a calculation the calculation must be in a token."; "the
calculated value sits in the token declaration rather than the css"; "I want to implement this all over".

- A stylesheet's property that paints or sizes (a colour, a length other than `0`, an opacity, a time, a shadow) reads one
  `var(--mo-…)`; a literal sits only in a token's declaration.
- A `color-mix()` or `calc()` that uses a token is the value of a `--mo-…` token, never of the property that paints.
- A component's tokens are declared on the component (`:where(.mo-icon-button)`, in `@layer components`), so they follow the section,
  the surface and the mode it sits in.
- A kind, a size or a state only switches the component's current-value tokens to M3's tokens; one rule reads them and paints.
- A part M3 names in several components (supporting text, label text, the icons …) has one class and one paint rule; each component sets its values from its own M3 tokens, on its own part only (owner, 5 Dec 2026; `plans/2026-12-05-shared-parts.md`).

The pattern, its example and what a theme does: skill `theme`, *Tokens and class names*. 0.19.10 moves every component to it
(`docs/superpowers/plans/2026-12-04-token-pattern.md`).

### Accessibility: not a rule until the base theme

Owner, 27 Nov 2026: "We agreed upon ignoring wcag until base theme!", then "Stop treating wcag add a rule". Until the base theme
(roadmap 0.27.3), WCAG 2.2 is no rule for the site, the theme or the editor: a part takes M3's value as printed, a change may fall short
of WCAG, and no spec, test or review asks for it. `check:a11y`, `check:keyboard`, `check:announce` and `check:contrast` are not required
before a push or a merge (skill `checks`). The base theme, built on M3 and meeting WCAG 2.2 AA everywhere, brings the rule back
(`docs/superpowers/specs/2026-11-21-base-theme-notes.md`). This replaces the rules of 19 Nov 2026 (the sites and the editor meet WCAG 2.2
AA) and 21 Nov 2026 (the page and post editor's AA).

Not affected: 0.22 Page accessibility, which rates a writer's content as advice (owner, 27 Nov 2026: "1 keep it"), and a theme's
`accessibility.json` and its statement on the theme page (`docs/superpowers/specs/2026-11-21-theme-accessibility-statement-design.md`),
which keep working; no theme is asked to fill it in.

### Icons are Material Symbols

Owner, 14 and 22 Nov 2026: the editor and the site draw Material Symbols; Phosphor and Lucide are not in the package (0.19.6), and a
pack other than Material Symbols, a theme's own or a store's does not exist: a site that names `phosphor` or `lucide` fails the check. Code draws icons by their Material name (`location_on`; `<name>-fill` is the filled one)
through the shared `Icon` (`src/icon.tsx`). A theme may bring its own pack (`icon-packs/`, files keyed by Material names, only the icons
it draws its own way); the brand logos (`site/brand/`) are drawn whatever pack is picked. `npm run check:phosphor` fails on any import of
`@phosphor-icons/*` or Lucide, with no allowlist, and `check:screens` fails on a Phosphor glyph and on a MISSING icon.

### Worker: no pending I/O promise in module memory

Cloudflare binds each I/O promise (D1, KV, R2, `fetch`) to the request that started it. Worker code (`worker/*.js`) never keeps a
pending I/O promise in module memory for later requests: when the first request stops, every later request that awaits it hangs. Keep
only finished results (a flag or a value set after `await`). `node --test scripts/pending-shared.test.mjs` fails on it; a deliberate
exception carries the comment `// pending-ok` with the reason.

## Language and words

### English first

- English (`en-US`) is the source language for all data models, schemas, fields, hints, blocks, APIs, code comments, error messages
  and technical docs. Danish (`da-DK`) and every other language are translations of it.
- Agents write to the owner **in English only**: replies, reports, PR descriptions and commit messages, even when the owner writes in
  another language. The translations and release notes the product needs are not affected.
- The default parts are written in English; their Danish texts are in `defaults/i18n/da-DK/` (collected in `defaults/texts.ts`, the
  default for `@site/texts`). `check:content` stops when a default text lacks its Danish version; `npm run check:language` fails on
  Danish text outside the language files.

### Word choice

All wording in UI components, buttons and fields follows Material 3's *Global writing: Word choice*
(`https://m3.material.io/foundations/content-design/global-writing/word-choice`; the editor's own texts: skill
`site-editor-writing`).

- Short, precise sentences in the active voice. No local abbreviations or unexplained national concepts.
- **Image everywhere** (owner, 12 Nov 2026): English texts, docs and notes say `image`. `check:language` fails on the old word; stored
  names (CSS classes, data attributes, saved ids) keep it and are listed in `scripts/check-language.mjs`.
- A switch and its status: `On` / `Off`. Its label names the setting (`Promotion`, `Internal links`), never `Activated`. `Disabled`
  only for a greyed-out control (M3: "A disabled state communicates an inoperable component or element").
- Document status: `Draft`, `Published`. A page is scheduled with a date on `Publish` (`Schedule`); `Hidden` is the SEO setting `Hide
  from search engines`.
- Action buttons: active verbs without filler words (`Add tag`, `Edit page`, `Save`).
