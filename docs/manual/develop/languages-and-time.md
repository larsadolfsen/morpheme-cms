# Languages and time

Which languages the CMS has, where texts and translations live, and how a time stored in a page is read.

## Overview

English (`en-US`) is the source language of every data model, schema, field, hint, block, API, code comment, error message and technical doc; Danish (`da-DK`) and every other language are translations of it [CLAUDE.md, *English first*]. A site has one language, its `locale`, and one time zone, its `siteZone`. The Worker and the build read both from the site's `config` [`site/defineSite.mjs`, `lib/cms-version.mjs`].

## Specs

### The site's language

- `locale` in `src/site/config.ts` is the site's language with its country (BCP 47, `en-US`). It is the editor's language unless a person picks another on *Account* or the browser asks for one the editor has (`src/i18n/`). Commits are always in the site's language [`site/defineSite.mjs`].
- A site page's `<html lang>` is the site's language, written by the layout; a visitor's browser never replaces it. The editor's own pages (`/editor/…`) write the editor's language [`lib/documentLang.mjs`].
- `npx morpheme locale <code>` lays the files of `i18n/<code>/` over a new site, once: a layer file replaces the file at the same path, and `<path>.remove` removes `<path>`. It sets `locale` and deletes `i18n/` [`lib/locale.mjs`, `bin/morpheme.mjs`].

### Texts and translations

- A text is written in English where it is used and looked up in a dictionary of the language. A text with no entry shows as written; `npm run check:content` lists the texts a language lacks [`lib/translate.mjs`, `defaults/texts.ts`].
- The standard parts' Danish is in `defaults/i18n/da-DK/` (collected in `defaults/texts.ts`, the default of `@site/texts`). `check:content` stops when a standard text has no Danish version; the texts of a site and of its apps only warn [`lib/translate.mjs`, `splitMissing`].
- The editor's own languages are `src/i18n/en-US/` and `src/i18n/da-DK/`.
- A site writes its own texts in `src/site/texts.ts`. An app writes its texts in `texts.ts` or `texts.json` and in `blocks/<type>/texts.ts`. A store app has every text in en-US; other languages are optional [`defaults/texts.ts`; see [app contract](app-contract.md)].
- Danish text outside the language files fails `npm run check:language`, and so does the old word for *image* in English text [`scripts/check-language.mjs`; CLAUDE.md, *Word choice*].
- The editor's wording follows Material 3's *Global writing: Word choice* [CLAUDE.md, *Word choice*].

### Time

A time a person sets (a page's `publishAt`, a notice's end time) is stored as written on a clock, with no zone: `2026-11-01T08:00` [`lib/versions.mjs`, `lib/notice.mjs`]. **It is read in the site's own time zone, `siteZone`, never in a fixed zone** [Architect, 10 Dec 2026].

`siteZone(config)` returns, in order [`lib/cms-version.mjs`]:

1. `timeZone` in the site's config, when it is a valid IANA zone (`Europe/Copenhagen`).
2. The zone of the locale's country (`da-DK` → `Europe/Copenhagen`, `en-GB` → `Europe/London`, `en-US` → `America/New_York`): the table `ZONES`, one zone per country.
3. `UTC`.

Where a time is read:

- **Scheduled publishing.** A version with `publishAt` is a draft until that time in `siteZone`, then published. A build after that time has it, and each hour the Worker publishes what is due [`lib/status.mjs`, `lib/scheduled.mjs`, `worker/publish.js`].
- **Notice end time.** The site leaves out a notice whose end time has passed when it builds, and the visitor's browser removes it when the time passes between two builds [`lib/notice.mjs`, `src/standard/notice/load.ts`].
- **The daily CMS check.** The Worker checks npm for a new version once a day from 03:00 in `siteZone` (`NIGHT_HOUR`) [`lib/cms-version.mjs`, `worker/cms-update.js`].

## Guidelines

- Write every new text in English first, then add its Danish in `defaults/i18n/da-DK/` for a standard part [CLAUDE.md, *English first*].
- Never write a fixed zone in code that reads a stored time. Take the zone from `siteZone(config)` and pass it in, as the Worker does for the daily check [`worker/cms-update.js`, `dailyCheck`].
- Keep `lib/` files the Worker imports free of packages and I/O; `lib/cms-version.mjs`, `lib/notice.mjs` and `lib/status.mjs` take what they need as arguments [see [architecture](architecture.md)].
- Never add a migration or an alias for an older language file or name [CLAUDE.md, *No backwards compatibility, no fallback*].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: every site has one `locale` and one `siteZone`; a time is read in that zone whatever the site's country, theme or apps.
