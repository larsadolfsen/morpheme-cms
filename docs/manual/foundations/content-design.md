# Content design

How texts are written: word choice, global writing, alt text, notifications, languages and the editor's own texts.

## Overview

Every text a person reads in the site's parts or the editor is clear to anyone, in any language it is translated to. Material 3 follows AP Style unless it says otherwise. [M3: foundations/content-design/overview]

## Specs

- **Source language.** English (`en-US`) is the source of every data model, schema, field, hint, block, API, code comment, error message and technical doc. Danish (`da-DK`) and every other language translate it. [CLAUDE.md, *English first*]
- **Where translations live.** The default parts are in English, their Danish texts are in `defaults/i18n/da-DK/` (collected in `defaults/texts.ts`, the default for `@site/texts`). `npm run check:content` stops when a default text lacks its Danish version; `npm run check:language` fails on Danish text outside the language files. [CLAUDE.md]
- **Alt text** [M3: content-design/alt-text]: describes the meaning in context, at most 140 characters; a decorative image has `alt=""`; does not start with "image of"; does not repeat the caption; may name the type (chart, map, graph); is never an auto-generated file name; the same image may have different alt text in different places.
- **Notifications** [M3: content-design/notifications]: about the person; the most important information first; a clear action; no dynamic text in a title; title under 29 characters, collapsed body under 40, expanded body under 80, one or two buttons of one or two words; a day by its name, not "today" or "tomorrow"; no product name repeated; emoji sparingly; opt-out in context.

## Guidelines

1. **Word choice follows Material 3's *Global writing: Word choice*.** Short, precise sentences in the active voice. No local abbreviations or unexplained national concepts. [CLAUDE.md, *Word choice*; M3: global-writing/word-choice]
2. **Global writing.** Use global examples. Explain local references. Keep sentences short and simple, because other languages run about 1.5 times longer. Avoid abbreviations, idioms, colloquial and polite filler ("Please", "Sorry", "Thank you", especially in errors). Name what "this" and "that" point to. Reduce jargon. Give translators a description for each message. [M3: global-writing, word-choice]
3. **Say `image`,** not the old word. `check:language` fails on it; stored names (CSS classes, data attributes, saved ids) keep it and are listed in `scripts/check-language.mjs`. [Owner, 12 Nov 2026]
4. **A switch and its status** are `On` and `Off`. The label names the setting (`Promotion`, `Internal links`), never `Activated`. `Disabled` is for a greyed-out control only. [CLAUDE.md, *Word choice*; M3: "A disabled state communicates an inoperable component or element"]
5. **Document status** is `Draft` or `Published`. A page is scheduled with a date on `Publish` (`Schedule`). `Hidden` is the SEO setting `Hide from search engines`. [CLAUDE.md]
6. **Action buttons** are active verbs without filler (`Add tag`, `Edit page`, `Save`). [CLAUDE.md]
7. **A writer describes every image or marks it decorative.** A card's image is described or marked decorative with the *Decorative image* switch; never assumed decorative. An image counts as described when it has its own alt text or the Library's text. [Owner, 26 Nov 2026, spec `2026-11-26-page-accessibility-design`]
8. **A dialog is for a short message,** a confirmation or one short choice. A text that needs a form is a pane or page. [Owner, 15 Nov 2026: "Dialogs are only for short messages, not for settings."]
9. **Languages of a site.** A translation is an extra file under `/<language>/`; the main language's pages never move. This is built with 4.1. [Spec `2026-12-05-1-0-contract-settlement-design`, 2]
10. **The editor's own texts** follow these rules. [CLAUDE.md, *Word choice*]

## Accessibility

No WCAG rule until the base theme. The rating of a writer's content (alt text, link text, table headers) stays as advice. See [accessibility](accessibility.md).

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/content-design/overview, /global-writing, /word-choice, /notifications, /alt-text · MWG: `accessibility`, `html` · Every site: every site gets the same English source and Danish default texts; a site adds languages as files, never changes a rule.
