# Planned decisions

Lars's decisions that aren't in the code or the docs yet, word for word, with their dates, then the open questions and the unfinished plans. Collected on 25 December 2026 from project memory and the plan files, and checked against `feature/0.20` by reading the code and docs. Nothing was run. "(not checked)" means it couldn't be settled whether the decision is already in.

Venus theme decisions are left out except one: the theme isn't maintained for now.

## Releases and scope

- 2026-12-23: "6, yes, 020 will be the release of both of them."
  0.20 includes the former 0.21 (page editor and migration). Not written in the repo; `docs/develop/data.md` still says "0.21 page editor".
- 2026-12-23: "5, agree, move them up."
  Backups, roles, email, the deploy gateway, MCP writing and the new apps come after 0.20. Not written in the repo.
- 2026-12-24: "Yes, into 0.20" (card)
  The deploy gateway's page-building part stays in 0.20.
- 2026-12-24: "Steps 1 to 5" (card; from the notes)
  Which gateway steps go into 0.20.
- 2026-12-24: "Yes, in 0.20" (card; from the notes)
  The new menus are built in 0.20.
- 2026-12-25: "Panels wait."
  Menu `nesting: Panel` isn't in 0.20. The docs don't say which release.
- 2026-12-25: "No, we can wait with that."
  Section tabs in the sidebar. The docs don't say which release.
- 2026-12-25: "Yes, page editor next" (card; from the notes)
  The new page editor comes before the other backend screens.
- 2026-12-20: "Yes to all" (card with several scope questions)
  Multiple languages come later; `docs/develop/languages.md` gives no release.
- 2026-12-22: "I will change Cloudflare to 0.20"
  The demo's production branch, Lars's own action (not checked).
- 2026-12-24: "We are not maintain no ing the Venus theme for the moment"
  Don't hold work for Venus, update it or flag it.

## IDs, files and storage

- 2026-12-25: "All files should sue IDs. So a name should never bring something back"
  The whole project. Not fully in.
- 2026-12-25: "Everything should have an id"
  `data-model.md` covers what's in the database; the rule isn't fully in.
- 2026-12-25: "Reinstalling an app brings back setting is okay, but it should be based on the app id"
  Not in `docs/develop/apps.md`. The app ID plan isn't approved.
- 2026-12-25: "Inline Json in files storage, entries in databases. Correct"
  Blocks: inline JSON in file storage, own entries in databases, both with IDs. `data.md` doesn't say how a page file holds a block. The build is held (see open questions).
- 2026-12-25: "We don't edit by hand. We edit in. The cms or with llm"
  Don't design content files for hand editing.

## Docs

- 2026-12-25: "Then we should either update the doc or update the code. They should match 100%"
  Work already built. `CLAUDE.md` says the code gets fixed; it doesn't say a docs page may be changed to match.
- 2026-12-25: "1 yes"
  Answers whether to fix the places where built work differs from the docs, starting with saving and publishing.
- 2026-12-25: "2 these are based on md3 which mean we need to support them."
  The extra Style screens (Motion, Shape and so on) stay and the docs change. The editor skill still lists theme, colors and icons.
- 2026-12-25: "I want app documentation and data model documentation to be their own areas in the documentation as componetns are. Their file Sneed's to be split into smaller files"
  Not done.

## Theme and icons

- 2026-12-25: "Approve. Remember that icons packs will be available in the store"
  Approves the icon plan, both steps in 0.20. Step 1's first part is merged (PR 2203).
- 2026-12-25: "The theme may add any icons it want, and add/name them instead of standard icons" and "It may be custom icons or materiel icons"
  Theme icon sets (step 2). Not planned and not in the docs.
- 2026-12-25: "No theme may not use svg files to add icons."
  `docs/develop/themes.md` still allows SVG files in a theme's `icons/` folder.
- 2026-12-25: "These are custom icons and should be drawn by the icon component", "Align them with material" and "What I said was out own icons need to be added to the icon component and served from it"
  The CMS's own backend drawings (add block, block settings, text sizes) get names in the icon component, with nothing redrawn. Built on `claude/theme-icons-own-drawings`, not merged.
- 2026-12-20: "a theme should not be allowed, or a blog should not be allowed to demand something that it doesn't provide itself" and "Yes, general rule and check" (card)
  The rule is in `themes.md`. The check isn't built (unmerged branch `feature/theme-provides`).
- 2026-12-20: "I want the build to be fast"
  Measure and report build time for changes to the build. No rule in the repo.

## Blocks, components and apps

- 2026-12-23: "4, yes, remove testimonials, so return when we do the app."
  Leftovers remain: `site/testimonials.ts`, `src/standard/ownedLists/testimonials.ts`, `defaults/editor.ts`, `defaults/rules.ts`, `defaults/standard.ts`, `lib/siteSettings.mjs`.
- 2026-12-23: "Yes, apps should use the same file names as we do. This lines into what I say that is our blocks, and our apps should be created as third party almost, so what we can do, everybody else can do."
  Partly in `docs/develop/apps.md`. App blocks don't yet get everything core blocks get.
- 2026-12-24: "Because we have an app doesn't mean others can't build it"
  Having our own version of something never removes it from what others can build.
- 2026-12-24: "No, providers are not apps because you select the provider when you install the CMS, but you should be able to change provider."
  `gateway.md`, `apps.md` and `CLAUDE.md` still call providers apps. Lars later doubted that changing provider is needed now.
- 2026-12-25: "This is factually not correct. An app has always been to be able to add blocks by themselves. For example, a product card." and "This was the whole idea behind apps."
  `docs/apps/products.md` and `testimonials.md` still say the app has no block of its own.
- 2026-12-25: "Yes to both new components"
  An Image and a Video component. Neither is built. Video is piece 7 of the block fix plan; Image comes right after it.
- 2026-12-22: "Yes"
  Answers whether the old way of filling a block from a data list can be removed once Static | Dynamic works. `src/standard/rows/` is still there.
- 2026-12-23: "User may hide a block on any screen size. It's not up to you to decide when to hide it."
  Never design automatic showing or hiding by breakpoint. The app bar docs say it for the header only.
- 2026-12-19: "Yes let's do it, but then we also need to add the col span"
  Block docs with live examples at several column widths. No demo page uses `columnSpan`, and only Cards implements it.
- 2026-12-22 (from the notes, Lars's words not found): Static | Dynamic is a connected button group at the top of the settings of every block that shows shared data.
  Built on Cards only; the editor skill still says "a switch".
- 2026-12-18 (from the notes, words not found): dividers are the editor's choice, never automatic or built into a component. (not checked)

## Media and pictures

- 2026-12-25: "I Think the media block should be able to insert svg files" and "The image component needs also to handle svgs. Agree"
  Media block and Image component. Not built; `docs/develop/security.md` still says a person can't upload an SVG.
- 2026-12-22: "No credit is not in the shared data model"
  `media.md` still lists "Later: credit" and the media block reads `creditText`. Lars never confirmed that this removes them.
- 2026-12-22: "CreditParams is okay, but it shouldn't be shown on a card or list. Agree"
  No card or list shows a credit today; the rule isn't written.
- 2026-12-20: "2, but it should be used before the app. Why doesn't all pictures save a color value?"
  Every picture stores a colour value. Not in code or docs.
- 2026-12-20: "And the page gets the color value from the first image."
  For file and database pages alike. Not built.
- 2026-12-20: "Yes, one rule for all pages" (card)
  File pages also use the first picture's stored colour. Not built.
- 2026-12-20: "When building the site and using an image the site should check if images has the value or calculate it. Agree?" (agreed)
  A build step. Not built.
- 2026-12-20: "We don't offer dynamic colors yet. It will be offered in an app. But we need the value from the site. Agree?" (agreed)
  Core only supplies the value to apps.

## Colors (backend)

- 2026-12-23: "Should not be called source color. It should be called primary color, as Google calls it."
  Color screen wording in every language, and `docs/styles/color.md`. Not in.
- 2026-12-20: "I think the color scheme and the color picker should be different pages. What about adding a fab to the color page that lets you create color schemes and save them. And the color page shows a list of color schemes and the active one. Clicking a scheme shows the light and dark tabs. This also supports finding color schemes in the store later."
  Not built.
- 2026-12-20: "Instead of working on a new color picker just implement the md3 color we already have with the new design."
  Keeps today's generator. The new design isn't built.
- 2026-12-20 (from the notes, words not found): the list's FAB is a FAB menu with "Create colour scheme" and "Find in the store", chosen knowing it differs from Material 3, on the Colors page only.
- 2026-12-20: "Small custom swatch part" (card)
  A backend-only three-stripe swatch as the list's media. Not built.
- 2026-12-20: "Instead of a field for the name add a pencil next to the New color scheme. Clicking it lets you edit the title there" and "This should be a reusable pattern"
  A title edited in place. Built on the unmerged branch `feature/color-schemes`, not in 0.20.
- 2026-12-20: "Approved" (the sketch of colour tokens as expandable lists by category in a left pane, with a preview of real frontend pages)
  Not built.
- 2026-12-20: "1 yes" (fix the secondary colour bug)
  With custom harmony the Secondary and Tertiary tiles still show the pick (`src/Colors.tsx`).
- 2026-12-20: "Yes to all" (card) and "in the open points."
  Contrast: the browser's "more contrast" picks medium, a visitor's own switch for high comes later, medium and high only inside `prefers-contrast: more`. Only "contrast is the visitor's setting" is in the docs.
- 2026-12-20: "I also think that color theme builders should be apps, so that the material design generator app that we have now could be an app for people who like that kind."
  Parked by the later "implement the md3 color we already have".
- 2026-12-23: "I think we should warn them, but not choose for them."
  Low contrast with picked colours. Then parked: "I think that if it's not the new color we see, I don't think we should discuss it anymore."

## Backend app bar, navigation and screens

- 2026-12-23: "Okay, I took a new decision. Just testing in the backend. Only the widget screen should have the menu on compact screens, and everything else should have back arrows."
  Compact windows. Not done; the editor skill doesn't say it.
- 2026-12-23: "when you click on the next link, then we add the arrow that goes back to content or styles" and "Yes." (to "Should Content, Style and Globals each get a page that lists what's in them?")
  Section pages aren't built; the menu still has sliding lists.
- 2026-12-23: "remember this is for the header component, and then we may change names in the header block."
  Material 3 naming applies to the component first. Block names not decided.
- 2026-12-18: "No bottom sheet with search. They should be converted to full screen dialogues I stead."
  Not done (`PagePicker.tsx`, `BlockDialog.tsx`).
- 2026-12-18: "All bottom sheets that acts like dialogues in the backend should be full screen. Which ones do we have"
  Not converted; the wider split is undecided.
- 2026-12-18: "So those stay as is."
  Sort and filter on list screens stay bottom sheets. Not written.
- 2026-12-18: "And the doc toolbar should be a block that I can use whenever I want in the backend. And you should use it just in the editor."
  No backend toolbar block exists.
- 2026-12-18: "one search-and-filter block on all list screens"
  Not built.
- 2026-12-20: "Do the page headet fixes. Can this be a layout", "We use layout in front end then why do we build each editor page from bottom", "Sorry backend pages" and "Then add the redesign to 0.21"
  List screen header: search bar under the title, labelled filter and sort chips, an "SEO scores" chip, "Deleted items" in the list, as one block inside the screen's layout. Not built. 0.21 is now part of 0.20.
- 2026-12-20: "That is not a cost"
  The added height of that header is no objection.
- 2026-12-20: "Use, but the cookie scanner app is not installed" and "Until app is rebuilt"
  The list screen rework doesn't keep old parts for the cookie scanner; it may stay broken until rebuilt.

## Footer (backend)

- 2026-12-19: "Instead of this design convert it to using the same blocks as the frontend footer"
  It uses the footer classes but is hand-made (not checked in full).
- 2026-12-19: "I suggest the links are based on menus" and "The footer links should come from a menu, but that is not in place yet, so can you do it without?"
  The links still come from a list in code (`lib/footerLinks.mjs`).

## Frontend

- 2026-12-18: "On the front end, I want a promotion block that is a bottom sheet as before. And I don't want any […] fab button in the front end right now. You do it as a fab block that themes can add, but you shouldn't add it anywhere, okay?"
  `.claude/decisions.md` now describes a `fab` global, which may have replaced this (not checked).
- 2026-12-25: "But theme can still change it" and "Not an SVG. The name an icon that is pulled from the icon component"
  A theme changes the sidebar's and rail's icons by name. In `themes.md` since PR 2203.

## Ideas approved or saved for later (from the notes, words not found)

- 2026-12-17: all the ideas from the Prismic comparison, plus a free self-run start, no seat or traffic pricing, and a proof-by-example figure. Most are in the docs; pricing and the figure aren't.
- 2026-12-16: analytics and outside scripts are parked until the first part of the CMS is done. Lars wants full Google event coverage, explained plainly.
- 2026-12-25: keep the Sanzo Wada colour list for later. No use decided; rights to the book not checked.

## How to work

- 2026-12-25: "Yes, keep the unfixed security weaknesses out of the repository, including pull request texts, commit messages and code comments."
  Not in `CLAUDE.md`.
- 2026-12-25: "the Rail already works. So you shouldn't be changing things that works."
  Don't change what works.
- 2026-12-23: "you keep asking questions to change things that are already working […] you didn't read the documentation first"
  Don't ask to change what already works.
- 2026-12-25: "This is the same as you did before. We need to show what is chosen rather than do something else."
  Never override a user's setting; show what is chosen.
- 2026-12-22: "One question at a time" (also 2026-12-19: "One at a time")
  `CLAUDE.md` allows a numbered list.
- 2026-12-19: "You need to ask me about things and not leave things out."
  Ask before leaving any scope out.
- 2026-12-19: "Do not use tablets and computers. Use breakpoint names"
  compact, medium, expanded, large, extra-large.
- 2026-12-19: "There is no such thing as a site. It is called frontend"
  `CLAUDE.md` and `docs/` still say "site".
- 2026-12-19: "From now on the editor is the page editor. We will call it backend"
  "Backend" is the whole admin app; "editor" only the page editor.
- 2026-12-20: "You're writing all too much... Write just like simple, straightforward, and plain... Just tell me the facts."
  Answers to Lars.
- 2026-12-20: "Don't ask me questions until we are done discussing" and "stop referring to what I said before, instead focus on what we're talking"
  Design talks.
- 2026-12-23: "Don't save things in my Word. Write it concise and simple."
  How notes are saved. Lars later asked for planned decisions word for word, which this file follows.
- 2026-12-19: "Do not change skills or instructions I am working on them"
  May have been meant for that time only.
- 2026-12-23 (project instructions): plan one feature at a time in small pieces, each with its sources, and get Lars's yes before anyone builds. Decisions go in the docs or skills, in the same pull request.
- 2026-12-18 (from the notes, words not found): finish open pull requests before starting anything new; any revert or removal goes to Lars first as a short list; sketch a backend design before building it.
- 2026-12-23 (from the notes, words not found): tell Lars when a check or a locked file stops part of a job.

## Open questions

App IDs:

1. Is the app ID plan approved? <https://claude.ai/artifact/QLt4jPMi3ZfZ456PLwwaLQ>
2. For apps you write yourself, is the folder name the app's ID, as in the store? (recommended: yes)
3. When an app is removed and installed again, do its saved keys and sign-ins come back too, within 30 days? (recommended: yes)
4. May the parts of the plan in `morpheme-apps` and the store be done, although this project works only in `morpheme-cms`?

Icons:

5. Should a check stop icons drawn any other way than by the icon component?

Built work against the docs:

6. Which of the remaining mismatches still need a plan? Changing the icon pack or theme without a build (this clashes with "Global needs full build"); the base theme's name; and the editor menu items to remove, which Lars should see first.

Docs split:

7. Split the app and data model docs as the plan lists? (recommended: yes)
8. Fix the links in the `editor` and `docs` skills, the architect agent and `.claude/decisions.md` in the same pull request? (recommended: yes)

Pages and editor:

9. "Should all blocks also be there own file anyway?" (Lars's question, 25 December; the page ID work is held for it)
10. Is it OK that the page editor shows the page in a frame? Built that way in PR 2183.
11. Do templates become one file each in git? (a proposal)

Frontend:

12. New and imported sites: what header do they get now that the header has no menu button of its own? (a) Tabs on every size (recommended), (b) a sidebar block.
13. Back arrow on the frontend (not to be built yet): what does it do when the visitor came straight in, and which pages show it? Lars asked: "isn't there a difference between the back arrow in the browser and going back on the page?"
14. Should the header block's names follow Material 3 too?
15. The sidebar: now the rail is built, what else is needed and what should be kept?
16. Should the old "file pages" be removed? Don't build the removal without an answer.
17. Page colours: does "the first image" mean the page's own image, else the first in the text?
18. May the "Later: credit" line leave `media.md`? Unsplash's API guidelines ask for a visible credit (not read in full).
19. May the header's Style screen logo settings be removed, or should they work again?

Themes, apps and store:

20. Should themes also lose their own components and scripts, and may they still replace the phone menu? (recommended: themes keep only `theme.json`, styles, icons and templates)
21. May outside store sellers ship block and component code? `apps.md` allows full code from first-party publishers only; `CLAUDE.md` says sellers sell blocks.
22. Products and Testimonials pages: may "The app has no block of its own" change?
23. Price cards and testimonials as apps: highlight, badge, included points, free price and the review row.

Other:

24. `CLAUDE.md` says "Morpheme keeps no per-provider code", but the database and GitHub providers are built in. Should the line change?
25. May a site owner set a higher contrast for the whole frontend, and how are dark-mode brand colours handled?
26. May the FAB menu on the Colors page be recorded as a departure from Material 3?
27. Does your own sign-in move to the later release with roles?
28. Does a dynamic block without an order show the newest first?
29. What do a sound, a PDF or another file show in a Media block?
30. Should a subtype such as `Restaurant` show its parent's facts now, or with the type catalog? (recommended: later)
31. Should `docs/` say "frontend" instead of "site"?
32. Removing `.claude/decisions.md`: it needs a plan and your yes, including where Promotion sits.
33. May old remote branches be deleted, for example `claude/header-open-from` (pushed by mistake) and the `feature/architecture-*` scratch branches?
34. The gallery page is its own later job: you see a sketch before it's built.
35. WordPress import, change sets, automations, content checks and translations were suggestions only. Are they wanted?

## Plans

Project files named here are in this project's files, not in the repository. Download them before the project is closed.

| Plan | What it does and what's left | Approved by Lars | Link |
| :--- | :--- | :--- | :--- |
| Built work against the docs | Make code and docs match. A first fix in saving is built but not merged; the other points are in `code-gaps.md` | Yes, 25 Dec ("1 yes") | `architecture/docs-match-jobs.md` |
| Every app has its own ID | One ID per app, the same on every install. Not to be built | No | <https://claude.ai/artifact/QLt4jPMi3ZfZ456PLwwaLQ> |
| Split the app and data docs | New `docs/apps/` and `docs/data/` folders, one subject per file; old files deleted and links rewritten. Nothing moved | No | `architecture/docs-split-plan.md` |
| IDs in page files | Page and block IDs written into GitHub files. Unfinished on `claude/project-thread-nt5vfs`; don't merge it as it is | Held: first approval withdrawn, then "Correct" to inline JSON | <https://claude.ai/artifact/J9GD6cW7WcRbwMpUB1x5zL> |
| Theme icons | Step 1: a theme names which icon replaces another (merged, PR 2203). Left: two unmerged branches, `claude/theme-icons-raw-files` and, on top of it, `claude/theme-icons-own-drawings`. Step 2, theme icon sets, needs its own plan | Yes, 25 Dec | No link |
| Gateways, steps 1 to 5 | One gateway for everything outside. Step 3 pieces 4 and 5 and steps 4 and 5 are left | Yes | <https://claude.ai/artifact/TS68MeuqSR9zR7vBHnUdKR> (step 3: <https://claude.ai/artifact/KA46dvDrvQ15yfSq8KB8E6>) |
| Database content and page building | Header, footer and menus from the database, pages built as HTML. Providers by others come after; a signed-in save on Cloudflare is untested | Yes, 24 Dec | <https://claude.ai/artifact/9vFoeuj1jPGDRCM1B917RM> |
| App block names | Stored names for app blocks. Left: the built-in blocks' names, with the page editor | Yes, 24 Dec | `architecture/app-blocks-plan.md` |
| Menus | Menus as documents and a Tabs block. Left: step 3 (the Menu block into Tabs, submenus, icons) and the rest of step 4 | Yes, 25 Dec | <https://claude.ai/artifact/Jn3UL5gCB6qVPuBniMFwCA> |
| New page editor | Edit on the page itself. Piece 1 merged (PR 2183); pieces 2 to 8 and the Media block are left | Yes | <https://claude.ai/artifact/HC5sTjd85aakWea5SHXTBX> |
| Block fix plan, 16 pieces | Blocks built from shared components. Pieces 1 to 4 merged; 5 to 16 left, the Image component after piece 7 | Yes, 25 Dec | <https://claude.ai/artifact/B5ikxzQzKTBt6ZrQGrS2Q5> |
| Blocks, components and apps | Apps can add components. Step 1 (docs) merged; step 3 is left, steps 6 to 8 after 0.20 | Yes, 25 Dec | <https://claude.ai/artifact/PkmjPmo3En9r9JtgganAV2> |
| Header | A header built from blocks. Left: piece 11, editing it in the page editor | Yes, 23 Dec | <https://claude.ai/artifact/E4piW37iGjNyNNM8oWfS7x> |
| Sidebar and rail | Part of the menu plan. Left: fold-out levels, rail tabs and breakpoints | Yes | `architecture/docs-match-jobs.md` |
| GitHub and database sites match | The same header, menus, footer and colors on both | Yes, 25 Dec | <https://claude.ai/artifact/AiHdPJQbVc4KRiL9tNmmRh> |
| Cookie list in the database | The cookie list saved in the database. Three pull requests merged; follow-ups are open | Yes, 25 Dec | `architecture/cookie-list-database-plan.md` |
| Backend migration | Shared layouts, screens, the check that keeps backend parts off the frontend, removing `src/ui.tsx` | Yes, 18 Dec | `migration/migration-plan.md` |
| Color screens | Scheme list, scheme and edit pages | Sketch approved; not started in 0.20 | `colours/picker-sketch/build-plan.md` |
| Theme defaults check | Merge or redo `feature/theme-provides` | Yes (the rule) | branch `feature/theme-provides` |
| Text styles | Only Material 3 type styles. All 11 pieces merged; the locked-files approval on the pull request into `main` is left | Yes, 23 Dec | <https://claude.ai/artifact/DBrmfNmwmbF6nmbBTfjp4z> |
| Remove `.claude/decisions.md` | A plan is still to be written | Planning agreed only | None |
| Looks an app adds to core blocks | A design idea | No | None |
