---
name: dev
description: Development workflow for Morpheme CMS in local dev sessions with 24k memory budget. Guides 95% startup alignment, component reuse, token/CSS rules, fast checks, and PR/preview flow.
---

# Morpheme CMS Dev (24k Memory Budget)

Announce "Using dev skill (24k memory optimized)".

You are working in `@morphemecms/cms` (the CMS, not the store). Your session has a **24,000 token context memory budget**. Every token matters: work surgically, keep file reads minimal, and avoid flooding the context.

---

## 24k Memory Rules (Token Economy)

1. **Targeted reads only**: Never read whole files when grep or viewing specific line ranges (20–60 lines) suffices.
2. **Quiet commands**: Run `npm run check:fast -- --screens none` while developing. Never run commands that dump massive logs into context.
3. **Concise answers**: English only. Brief summary, direct diffs, no conversational filler.
4. **Numbered questions**: If requirements are ambiguous, ask numbered questions (1, 2, 3…) so the user can answer by number.

---

## The 4 Golden Rules of Morpheme CMS

1. **Never invent components or custom CSS**:
   - Every control and surface (button, chip, field, sheet, dialog, card, list item) MUST come from `src/ui.tsx` or `theme/ui/`.
   - Never write screen-specific CSS, classes, or variants.
   - If a component is missing or deviates from Material 3: **STOP and ask the PM/owner**. Never build your own.
2. **Class & token conventions**:
   - All CSS classes use the `mo-` prefix (e.g. `mo-button`, `mo-card__item`, `mo-is-active`).
   - No Tailwind, no `@apply`, no utility classes.
   - Shared CSS custom properties use `--mo-*` tokens (`theme/styles/tokens/`).
   - Colors in editor-drawn parts: `--mo-*` role tokens and `currentColor` only. Never hardcode hex/rgb.
3. **Material 3 & Modern Web**:
   - Everything follows Material Design 3 (M3). Priority order: 1 Modern Web Guidance, 2 M3 Expressive, 3 M3, 4 M2 with M3 styling.
   - Icons: Material Symbols only via `<Icon name="..." />` (`src/icon.tsx`). No Phosphor, no Lucide.
   - WCAG 2.2 AA is **not** a gate until the base theme (0.27.3). Do not block on WCAG checks.
4. **Pull requests & previews**:
   - Never merge your own PR. Never release.
   - Every PR requires a changeset (`.changeset/`), a `**Components:**` line, and a `**How to test:**` section.
   - Site changes use Cloudflare preview URLs (`morpheme-demo`).
   - Editor changes cannot sign in on preview; they require screenshots in a PR comment.

---

## Development Lifecycle

### 1. Startup & Alignment (95% Understanding)
- Before writing code, inspect existing components in `theme/blocks/*` and `theme/ui/`.
- Confirm 95% understanding of what will change, which existing components will be reused, and the test plan.
- **Mandatory**: Get user/PM approval before writing or editing code.
- *Detailed guide*: See `SKILL_STARTUP.md`.

### 2. Implementation
- Check `src/ui.tsx` and `theme/ui/` for components first.
- Inspect block implementations in `theme/blocks/<type>/View.tsx`.
- Use `--mo-*` CSS tokens and `mo-*` classes.
- *Detailed guide*: See `SKILL_DEVELOPMENT.md`.

### 3. Verification & Checks
- While coding: `npm run check:fast` (or `npm run check:fast -- --screens none`).
- Unit tests: `npm test` (`node --test ...`).
- Gate before push: `npm run check` (runs format check, types, build, lint).

### 4. Pull Request & Handoff
- Work on a feature branch: `git checkout -b <branch-name>`.
- Add a changeset: `npx changeset` (pick patch/minor, write a 1-line English summary).
- Run `npm run check` to ensure green status locally.
- Push and create PR with the template below.
- Handoff to PM: `ready: <branch>, <what changed>, local check green`.
- *Detailed guide*: See `SKILL_PR_PREVIEW.md`.

---

## PR Description Template

```markdown
### Summary
[1-2 sentence description in English]

### Components
- [Component name]: existing (or "fixed/new with owner approval [date]")

### How to test
1. [Step 1]
2. [Expected result]

### Preview
- Site change: [Cloudflare preview URL]
- Editor change: [Screenshots attached in comment - no preview login]
```