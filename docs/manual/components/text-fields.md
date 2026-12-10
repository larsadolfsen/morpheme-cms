# Text fields

A text field lets a person type text. The CMS's part is `TextField` (the theme's, `theme/ui/TextField.tsx`); the editor uses it through `TextField` and `TextArea` in `src/ui.tsx`, and a field that is tapped to choose through `ChoiceField`.

## Overview

- Use a text field when someone needs to enter text, such as contact or payment information [M3: text-fields/guidelines, Usage].
- There are two kinds, `outlined` (the default) and `filled`. Both work the same; choose by style: the one that fits the visual style, serves the UI's goals and is most distinct from buttons and surrounding content. Outlined has less emphasis, so it suits forms with many fields [M3: text-fields/guidelines, Choosing text fields].
- Use one kind per region. A page with both separates them by region (outlined in one section, filled in another), never next to each other or in the same form [M3: text-fields/guidelines, Using both text field variants].
- Input comes in three forms: a single line, a multi-line field that grows with its text (`multiline`), and a text area of fixed height (`rows`). A single line is no place for a long answer. On the web use a text area, not a multi-line field [M3: text-fields/guidelines, Input text].
- M3 prints no Expressive variant for text fields, so baseline M3 applies.

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container | 56dp high; filled `surface-container-highest`, top corners `extra-small`; outlined shape `extra-small`, outline 1dp `outline` | M3: text-fields/specs; tokens `md.comp.filled-text-field.*`, `md.comp.outlined-text-field.*` |
| Padding | 16dp left and right (12dp beside an icon), 8dp top and bottom; 16dp between an icon and the text | M3: text-fields/specs, Measurements |
| Icons | 24dp, `on-surface-variant`; the error icon uses `error` | M3: text-fields/specs |
| Supporting text | `body-small`, `on-surface-variant`, 4dp under the container; 16dp between it and the counter | M3: text-fields/specs |
| Input text | `body-large`, `on-surface`; prefix, suffix and placeholder `on-surface-variant`; caret `primary` | M3: text-fields/specs |
| Label | `body-large` in the empty field, `body-small` above the text once populated; `on-surface-variant`, `primary` when focused, `error` in error | M3: text-fields/specs |
| Focus | outlined: outline 2dp `primary`; filled: active indicator 2dp `primary` | M3: text-fields/specs |
| Hover | outlined: outline `on-surface`; filled: state layer `on-surface` and active indicator `on-surface` | M3: text-fields/specs |
| Disabled | text, label, icons and supporting text `on-surface` at 38%; outlined outline 12%; filled container 4% | M3: text-fields/specs |
| Target | 56dp | M3: text-fields/specs |

- Class names: `mo-text-field` with `mo-is-outlined` or `mo-is-filled`, `mo-is-error`, `mo-is-multiline`, `mo-has-leading-icon`, `mo-is-without-label`, `mo-is-small`; parts `mo-text-field__container`, `__input`, `__label`, `__leading-icon`, `__trailing-icon`, `__error-icon`, `__prefix`, `__suffix`, `__trailing-action` (with `__clear`, `__visibility`), `__supporting-row`, `__supporting`, `__invalid-text`, `__counter`, `__counter-over` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-filled-text-field-container-color`, `--mo-comp-outlined-text-field-outline-color`, `-hover-outline-color`, `-focus-outline-color`, `--mo-comp-filled-text-field-icon-size`, and the same for the outlined kind; `docs/m3-tokens/md.comp.filled-text-field.json`, `md.comp.outlined-text-field.json`), declared on `:where(.mo-text-field)` in `@layer components` in `theme/styles/tokens/ui/comp/text-field.css`. Material's values are in `theme/styles/tokens/material/comp/text-field.css` [owner, 4 Dec 2026: "Everything must come from a token. If there is a calculation the calculation must be in a token."; no fallback, CLAUDE.md *No backwards compatibility, no fallback*].
- The field's height is a token with the density in it: `--mo-comp-text-field-box` is the container height plus `--mo-sys-density` times `--mo-sys-density-step`, 4dp a step, never the text. Density is not applied by default; a person or a theme chooses it, and the targets that change it stay at 48dp [M3: text-fields/guidelines, Density].
- Tokens that are not M3's (`--mo-comp-text-field-padding`, `-radius`, `-error`, `-label-surface`, `-affix-color`, `-supporting-color`, `-disabled-opacity`, `-multiline-radius`, the `-small-*` family of `mo-is-small`) are in the same file and in `scripts/m3-tokens.ours.mjs`. A colour context (a section on Primary, Secondary or Tertiary, a card on a colour) sets these on the field inside it; the field reads no fallback [token pattern rules 6 and 7].
- A theme sets a field's tokens on `.mo-text-field`, unlayered, never the current-value tokens [token pattern rule 8].

## Guidelines

Which export to use:

| Where | Use |
| :--- | :--- |
| The editor | `TextField`, `TextArea`, `ChoiceField` from `src/ui.tsx` |
| The site's own parts and blocks | `SiteTextField`, `SiteTextFieldButton`, `SiteTextFieldMenu` from `src/themeUi.ts` |
| An Astro component or a button that looks like a field | `siteTextFieldClass(kind, error, multiline)`, `siteTextFieldContainerClass`, `siteTextFieldInputClass` from `src/themeUi.ts` |
| A theme | `@theme/ui/TextField` (`TextField`, `TextFieldButton`, `textFieldClass`) |

Never write a field of your own [developer skill, hard rule: no own components].

Props of `TextField` in the theme:

| Prop | What it does |
| :--- | :--- |
| `label` | The name, drawn in the field and moving above the text. `hideLabel` only a screen reader reads it (set `placeholder`). Without `label` a form names the field with its own `<label for>` |
| `supporting` | The line under the field |
| `error` | A string: the field is marked and the string replaces `supporting`. `true`: only marked, the reason is said elsewhere |
| `invalidText` | What to say once the browser's check finds the field invalid after the person has worked in it (CSS `:user-invalid`). It replaces the line then and shows the error icon |
| `invalid` | The caller's own check fails (`setCustomValidity(invalidText)`), so the browser's check and the caller's are one |
| `kind` | `outlined` or `filled` |
| `leadingIcon`, `trailingIcon` | Material Symbols by name; `trailing` takes an `IconButton`; `errorIcon` shows the error icon |
| `prefix`, `suffix` | Text before and after what is written (a currency, a unit) |
| `clearLabel` | A clear button, shown only while something is written. `passwordLabel` with `type="password"` shows and hides the password |
| `counter`, `maxLength`, `limit` | A counter under the field (`12/50`). `limit` counts past it without stopping more and marks the counter (`mo-text-field__counter-over`) |
| `rows`, `multiline` | A text area of that many rows; or a field that grows with its text |
| `disabled`, `readOnly` | Disabled is greyed and inoperable; read-only looks as an enabled field and can be read and copied |

The editor's `TextField` and `TextArea` take `label`, `hint` (the line), `problem` (error text), `limit`, `invalid` and `invalidFallback` (the words for what the browser finds wrong that the editor's rules do not name, such as a number field holding text). `className` goes on the field around the input (width and place). `ChoiceField` is a button in the text field (the choice from a list, a country code), with `href` a link to a page of choices, an arrow (`keyboard_arrow_down` opens a sheet, `keyboard_arrow_right` leads to a page) and `size="small"` for a row's choice.

Rules:

- Every field has a label, aligned with the text and always visible. It does not truncate and does not wrap [M3: text-fields/guidelines, Label text]. A field named by a separate adjacent label may go without one, the label aligned to the field's leading edge [M3: text-fields/guidelines, Adjacent label].
- A required field shows an asterisk next to its label, and the form says what it means in the supporting text or in one note at the start. The asterisk has the label's colour [M3: text-fields/guidelines, Required text indicator].
- Supporting text is ideally one line, shown always or only on focus. A limit gets a counter [M3: text-fields/guidelines, Supporting text & character counter].
- Swap supporting text with error text; never show both, since the second shifts the layout. The error text says how to avoid the most likely error. The error also shows the error icon [M3: text-fields/guidelines, Error text, Error icon]. The code does it: `error` as a string takes the place of `supporting`, and `invalidText` takes the place of the line.
- Mark a field wrong only after the person has worked in it, never while they type the first time. The CMS uses `:user-invalid` for it [MWG: validate-input-after-interaction].
- A clear icon shows only when text is present. A password field has a show and hide button. A dropdown arrow means a nested selection [M3: text-fields/guidelines, Icons & images].
- A growing field uses CSS `field-sizing: content`; `theme/ui/textFieldUpdate.ts` sets the height only where the browser lacks it [MWG: field-sizing, named in the theme skill].
- A custom Enter handler in or beside a field checks `event.isComposing` [MWG: ime-safe-enter-submit, audit of 15 Nov 2026].
- On a phone a field may span the width of the window; on wider windows a flexible margin or container bounds it, never full width [M3: text-fields/guidelines, Adaptive design].
- Words: a label names what is asked for, short and in the active voice, by M3's word choice [CLAUDE.md, *Word choice*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/text-fields/overview, /specs, /guidelines, /accessibility · MWG: forms, validate-input-after-interaction, field-sizing, ime-safe-enter-submit · Every site: gets the same field and tokens; a theme changes it by setting its M3 tokens on `.mo-text-field`.
