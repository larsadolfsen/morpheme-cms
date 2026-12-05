# Review: shared parts, Part 2

Review session `session_01GGzusQYE8TkYegukfcFN5L` (opus, high), started by Architect (18); three rounds on 5 Dec 2026, code on
feature/0.19.10 at 9efaa91 (round 1) and b348f83 (rounds 2 and 3). Nothing committed, pushed or commented by the reviewer.

## Adoption (Architect (19), 5 Dec 2026)

- **Round 1** (revision 1, draft 2 of *List items structure*): no blockers. Majors 2 to 8 and every nit adopted in revision 2. Major 1
  (scope) narrowed to rule 4 and put to the owner as open question 1; rules 5 (renames only after revision 2), 6 (0.19.12) and 7 (a
  standing rule, no step) need no widening. Owner questions 2 to 5 answered by the Architect from M3, Modern web and the code (plan,
  *Open questions*), so only question 1 goes to the owner.
- **Round 2** (revision 2): no blockers. Major 1 (test 8 not runnable) adopted. Major 2 (rule 7 used the owner's word "fallback")
  adopted as wording: the rule says "a script for the browsers without it" and states that this is browser support, not what *No
  backwards compatibility, no fallback* bans. The reviewer's suggestion to ask the owner about it was not adopted: the order of priority
  (Modern web) answers it and the code already works this way; the owner is told when asked for approval. Every nit adopted in
  revision 3.
- **Round 3** (revision 3): no blockers, no majors. All three nits adopted in revision 4 (`.mo-card__supporting-text` in rule 6, test 7
  and the 0.19.11 plan's section 2.1; `leadingImage`, `leadingVideo` and `leadingMedia` stay apart; a `leadingAvatar` row).

## Round 1

Review of shared parts, Part 2: path plan-shared-parts-part-2.md. The file matches (15013 bytes, sha256 4a28e2d7…4378ca). Code checked
on feature/0.19.10 at 9efaa91. Baseline status is from web-features 3.49.0 on npm, the data web.dev and MDN show. M3's Switch Specs
read with Playwright. Nothing committed, pushed or commented.

Baseline today:
- Widely available: dialog (2024-09-14), :user-invalid (2026-05-02), :has() (2026-06-19), :focus-within.
- Newly available: Popover API (2025-01-27; Widely about 2027-07), <details name> (2024-09-03; Widely about 2027-03), ::details-content
  (2025-09-16), invoker commands (2025-12-12), field-sizing (2026-06-16).
- Not Baseline: popover="hint", scroll-state queries (Chrome only).

BLOCKERS: none.

MAJORS

1. Scope. 0.19.11 is conversion only (decided item 4), and the owner widened that for Part 1 only. Beyond renames:
   - rule 4: 6(a) new ARIA, 6(b) CSS that reads :has() and ARIA, 6(d) a new data-state mechanism;
   - rule 5: moving the editor's behaviours into the theme, merging the two galleries, ListItem's element conversions;
   - rule 7: every native replacement.
   These are renames only: hint→supporting, problem→error, icon→leadingIcon, count→trailing…, Switch checked→selected. Owner question 1.
2. Rule 7 / step 9 has nothing to do in 0.19.11. Of the candidates, only <dialog> is Widely available, and Search already uses it. The
   code already uses Newly features, with scripts as fallbacks: popover (theme/ui/Menu.tsx:191, and the editor's tooltip at
   src/ui.tsx:383); details name (theme/ui/List.tsx:449, with the expand script as its fallback); field-sizing
   (theme/styles/ui/text-field.css:341 and src/editor.css:1090). Fix: make rule 7 a standing rule: use a Newly feature with its script as
   a fallback, and remove the fallback once the feature is Widely available. Keep a dated table. Drop step 9 from 0.19.11. Owner
   question 2.
3. Rule 4's ARIA. aria-selected is allowed only on option, row, tab and gridcell (WAI-ARIA 1.2), not on a list item or a generic card.
   Test 5 expects it on a list item. List.tsx:394 already gives a selectable item aria-pressed (a button), aria-current (a link, :467)
   or a checkbox. A selected Card (Card.tsx:27, a div with a check mark) has no valid ARIA state unless it gets a new role. That is a
   behaviour change: owner question 4. Today 1 is wrong twice. The checkbox already has aria-invalid (theme/ui/Checkbox.tsx:51). The
   typing row already has aria-current="true" (src/InlineList.tsx:246, src/InlineCards.tsx:179); it is missing only in
   src/InlineNotice.tsx:48 and src/InlineVideo.tsx:21.
4. :focus-within cannot carry the typing row. The row being typed in is React state (src/InlineItems.tsx:260), kept while the focus goes
   to the icon slot's sheet or the bar. The same state also decides what renders (src/InlineItems.tsx:118). Fix: read
   [aria-current='true'], and add it in InlineNotice and InlineVideo.
5. Rule 5's names disagree with M3, Part 1 and the shared item spec. `trailingSupporting`: M3 Lists prints "Trailing text", Part 1 has
   .mo-trailing-text, and the item key is `trailingText`. ListItem's `headline`: M3 prints "Label text". `supporting`: the item key is
   `supportingText`. Checkbox and RadioButton keep `checked`, but M3's tokens are md.comp.checkbox.selected.* and
   md.comp.radio-button.selected.*. Switch→`selected` does fit M3: its anatomy is "Track, Handle (formerly "thumb"), Icon", with selected
   and unselected states. Fix: one table of prop names per part, using the shared item's key where it has one and M3's anatomy name
   otherwise. Owner question 3.
6. Rule 5's "moves into the theme's part" changes the site, against "Nothing looks or works differently". The editor and the site have
   two separate tooltips: the editor's IconButton, IconLink and ToolbarButton use useTooltip (src/ui.tsx:188-215, 377): a popover with
   its own placement and the shortcut text; the site uses theme/ui/Tooltip.tsx with tooltip.script.ts. What the other wrappers add:
   Dialog moves the focus to the first control, with a MutationObserver (src/ui.tsx:4046); TopAppBar a scroll listener
   (src/ui.tsx:4003-4013); ListItem converts LeadingIcon, LeadingImage and LeadingToken, drops falsy values, and adds a default arrow
   icon (src/ui.tsx:1931-1990); TextField aria-invalid→error, invalid→invalidText, and invalidFallback (src/ui.tsx:460-482); Switch
   onChange(boolean) (src/ui.tsx:1627-1650). src/ui.tsx draws 46 distinct theme parts. Fix: a table per wrapper listing its renames,
   what it adds, and where that goes. Owner question 5.
7. Rule 6 and Today 3 are wrong. The Cards block already draws Card's anatomy: theme/blocks/cards/LinkCards.tsx:103-124 passes icon,
   headline, subhead, supporting, media, actions and divider. The Carousel does too (theme/blocks/carousel/View.tsx:19-21, 124-131).
   mo-block-cards__card-title, -subhead and -text are used only by the editor's src/InlineCards.tsx, plus CSS. mo-block-panel__title and
   mo-block-pricecards__card-title exist only in CSS; they are dead. The keys differ from the spec: it has `supportingText` and
   `buttons`, not `supporting` and `actions`. The spec still waits for its own revision: its Status says the migration comes out, and
   its section 7 keeps today's view fields. Fix: rule 6 targets the editor's Inline* parts and the dead CSS, and waits for the spec's
   revision. 0.19.12 is the right place.
8. Test 7 conflicts with the approved Part 1. Part 1 keeps .mo-card__* for cards, because M3's Cards anatomy prints only "Container".
   Test 7 expects mo-headline and mo-supporting-text on a card. Fix the test to use the card's own classes.

NITS
- A check by class name would hit the Button too: mo-is-error is also the Button's tone (theme/ui/Button.tsx:33).
- A state read through :has() raises specificity. Keep the (0,1,0) of the class it replaces, for example
  `:where(.mo-checkbox):has(:where(.mo-checkbox__input)[aria-invalid='true'])`.
- data-state: no static state samples exist today, so this is a new mechanism in shipped CSS. An alternative is to force the states in
  the screenshot tooling.
- What each script does beyond the native feature: textField: the counter, the clear button and the password button; tooltip: the
  delay, staying while hovered, touch, and the placement fallback; fabMenu and splitButton: keys, focus on the first item, and the
  label swap; search: filtering, aria-activedescendant, the docked layout and the scroll lock; sideSheet: a standard sheet is not a
  <dialog>, so command="show-modal" cannot open it; expand: the fade-in and reduced motion.
- The 0.19.11 plan's section 3.4 says .mo-switch__thumb. M3 prints "Handle (formerly "thumb")", and the code has mo-switch__handle
  (theme/ui/Switch.tsx:45).
- Today was counted on main. These hold on 9efaa91: the 25 scripts, the Today 2 table, the fold rows' aria-expanded (src/ui.tsx:1408,
  src/fields.tsx:1156), and busy with aria-busy (Button.tsx:102, IconButton.tsx:84).

QUESTIONS FOR THE OWNER
1. Scope. Should 0.19.11 also do rules 4, 5 and 7, beyond the renames?
2. Browsers. Widely available features only, or a Newly available feature with its script as a fallback, as the code does today?
3. Prop names. Should a part's props take the shared item's keys (headline, supportingText, trailingText), or each part's M3 anatomy
   name?
4. A selected card. Which role should it get: a checkbox, or a button with aria-pressed?
5. Tooltips. The editor shows a tooltip on an icon button. Should the site's icon buttons get it too?

## Round 2 (changes only, revision 2: 19942 bytes, sha256 2ad84ff6…9454ba)

Resolved: majors 2 to 8 and every nit. Major 1 is narrowed to rule 4 and goes to the owner. Rule 4 reads a selected list item from
aria-pressed, aria-current or the checkbox's :checked; the specificity example holds; the Button's tone mo-is-error is handled; rule 6
is placed in 0.19.12, and Today 3 and test 7 are corrected; rule 7 is a standing rule with the Baseline table.

BLOCKERS: none.

MAJORS
1. Test 8 cannot be run as written. InlineNotice has only its text field (fields ['text'], src/InlineNotice.tsx:18) and no icon slot;
   its "Show until" setting is in the block's settings sheet. Fix: Notice: type in the text, then open the block bar's settings ("Show
   until"). Video: type in the title, then use the bar's "Change link" (src/InlineVideo.tsx:3), which opens its sheet. Expect
   aria-current="true" on .mo-block-notice and on .mo-editor-inline-video while each sheet is open.
2. Newly available features used with their script kept, against CLAUDE.md's *No backwards compatibility, no fallback*. In substance
   there is no clash: that rule is about our own old forms (aliases, var() fallbacks, migrations); a script for browsers that lack a
   feature is browser support (Modern web, priority 2). But rule 7's wording uses the owner's own word, "fallback" ("no fall back in
   code eg aliases"). Fix: rule 7 says "a script for the browsers without it", never "fallback", and states that this is not what *No
   backwards compatibility* bans. Since CLAUDE.md's rule is the owner's, put that one line to the owner as a second question alongside
   Q1.

NITS (the prop table)
- Checkbox and Switch: M3 names no supporting text for them (Checkbox anatomy: container and icon; Switch: "Track, Handle, Icon"); Part
  1 also keeps their supporting text as a component part. So `supportingText` there follows Text fields by analogy: say so.
- Card: its Specs anatomy prints only "Container". Cite the Cards Guidelines instead: "Cards can contain a headline, subhead, supporting
  text, media, and actions".
- Missing rows: ListItem `subhead` → `overline` (Lists anatomy "Overline"; List.tsx:236 draws .mo-list__item-overline); ListItem
  `leadingImage`, `leadingVideo`, `leadingMedia` → M3's "Leading media - image or video" (List.tsx:229-232); TextField and Chip `label`
  → `labelText` (Text fields "Label text…", Chips "Label text"; TextField.tsx:67, Chip.tsx:46).
- Not every `label` is M3's label text: on IconButton and Fab, `label` is the accessible name (Fab.tsx:56).
- The card's prop `supportingText` does not match its class `.mo-card__supporting`. Align them, for example as
  `mo-card__supporting-text` in the 0.19.11 renames.

OTHER NITS
- Rule 5 renames theme props that apps and Venus may use. Name these renames under Part 1's step 5 (the contract in 0.19.13) and in the
  list of what changes in Venus and the apps.
- Rule 7 has no trigger for removing a script once its feature becomes Widely available.

## Round 3 (changes only, revision 3: 21810 bytes, sha256 94f4d6e5…bb99cf2)

Resolved: test 8; rule 7's wording, reasoning and removal trigger; the prop table; Venus and the apps under Part 1's step 5.

VERDICT: no blockers and no majors. Three nits:
- The card's supporting-text class: rule 6 and test 7 still use `__supporting`; test 7 runs in 0.19.12, after the rename, so as written
  it would fail. The 0.19.11 plan's section 2.1 (`.mo-card__supporting`, line 95) needs the change too; add that edit to this Part's
  docs pull request.
- leadingMedia is more than a rename: `leadingImage` and `leadingVideo` take data (`ListItemImage`), `leadingMedia` a ReactNode
  (theme/ui/List.tsx:229-232). Say what `leadingMedia` takes, or keep the data props apart until 0.19.12 maps the item's `media` onto
  them.
- ListItem `leadingAvatar` (List.tsx:228) has no row; M3's Lists anatomy prints "Leading avatar", so a row would say it stays.
