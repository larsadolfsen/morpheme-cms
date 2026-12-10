# Accessibility

What is a rule today, what is not, and what stays.

## Overview

Material 3's accessibility principles: honour individuals, learn before and not after, treat requirements as a starting point; accessibility by default. [M3: foundations/overview/principles]

## Guidelines

1. **WCAG 2.2 is no rule for the site, the theme or the editor until the base theme** (roadmap 0.27.3). A part takes Material 3's value as printed. A change may fall short of WCAG, and no spec, test or review asks for it. [Owner, 27 Nov 2026: "We agreed upon ignoring wcag until base theme!", then "Stop treating wcag add a rule"; CLAUDE.md, *Accessibility: not a rule until the base theme*]
2. **These checks are not required before a push or a merge:** `check:a11y`, `check:keyboard`, `check:announce`, `check:contrast`. [CLAUDE.md; skill `checks`]
3. **The base theme brings the rule back.** It is built on Material 3 and meets WCAG 2.2 AA everywhere. [CLAUDE.md; `docs/superpowers/specs/2026-11-21-base-theme-notes.md`]
4. **What stays:**
   - The **page accessibility rating** (0.22) rates a writer's content (images without alt text, links without text, videos without a title, tables without a header row) as advice, in a section *Accessibility* of the page and post forms. [Owner, 27 Nov 2026: "1 keep it"; spec `2026-11-26-page-accessibility-design`]
   - A theme's **`accessibility.json` and its statement** on the theme page say what it meets and where it falls short. No theme is asked to fill it in. [Owner, 21 Nov 2026; spec `2026-11-21-theme-accessibility-statement-design`]
   - **Colours are the owner's.** The site's colours are chosen in the colour editor, which is responsible for contrast; a theme writes no colour value. [Owner, 26 Nov 2026; `lib/accessibility.mjs`]
5. **Code is built accessibly anyway.** Use native elements, labelled controls, a visible focus ring and real keyboard behaviour, because this is how the platform works and costs nothing extra. [MWG `accessibility`, `html`, `forms`; M3: foundations/interaction/inputs]

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/overview/principles · MWG: `accessibility`, `html`, `forms` · Every site: every site gets the rating of its writers' content and a theme's statement; no site or theme is held to WCAG until the base theme.
