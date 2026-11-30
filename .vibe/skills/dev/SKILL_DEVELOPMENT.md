# Development Subskill

Guidelines for building and styling features in Morpheme CMS under a 24k memory budget.

## Hard Rule: No Own Components

Owner rule: **Developers do not invent their own components.**
Every control and surface (button, chip, field, sheet, dialog, card, menu, bar) is the theme's existing component used through `src/ui.tsx` (or `theme/ui/`).

- Look in `theme/ui/` and `src/ui.tsx` first.
- If a component is missing or deviates from Material 3: **Stop and tell the PM/owner**. State the screen, what is needed, the closest existing component, and the M3 URL.
- Never write your own classes, markup, or CSS for a control or surface on one screen.
- Never add screen-specific variants.

## Classes & Tokens

### Classes
- Every class starts with the `mo-` prefix (`docs/class-names.md`).
- Component: `.mo-<component>`
- Part: `.mo-<component>__<part>`
- State: `.mo-is-<state>`
- Condition: `.mo-has-<what>`
- Block: `.mo-block-<type>`
- **No Tailwind**: Never use utility classes, `@apply`, `theme()`, or `@theme`.

### CSS Custom Properties
- Shared values use `--mo-*` tokens (`theme/styles/tokens/`).
- Never create a custom property if a `--mo-*` token already exists.
- Component tokens: `--mo-comp-<component>-*`
- System tokens: `--mo-sys-*`
- Reference tokens: `--mo-ref-*`

### Colors in Editor-Drawn Parts
- Colors in editor block parts (`src/editor.css`, `src/Inline*.tsx`) come ONLY from `--mo-*` role tokens and `currentColor`.
- Never hardcode hex/rgb values.
- Never use `color-mix` on role tokens (only allowed for M3 state layers and shadows).

## Material 3 & Icons

- Priority order: 1 Modern Web Guidance, 2 Material 3 Expressive, 3 Material 3, 4 Material 2 with M3 styling.
- Icons: Material Symbols only via `<Icon name="..." />` (`src/icon.tsx`). Never import Phosphor or Lucide.
- Accessibility: WCAG 2.2 AA is **not** a gate until the base theme (0.27.3). Do not block changes on WCAG checks.

## Token-Saving Development Practices (24k Memory)

- View specific line ranges instead of entire files: `view_file` with `StartLine`/`EndLine`.
- Run `npm run check:fast -- --screens none` while developing to get instant feedback without screen test overhead.
- Keep edits localized and contiguous.