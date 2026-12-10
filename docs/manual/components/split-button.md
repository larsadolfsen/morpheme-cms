# Split button

A split button joins a main action to a button that opens a menu of related actions. The CMS's part is `SplitButton` (`theme/ui/SplitButton.tsx`), drawn as Material 3 Expressive prints it.

## Overview

- Use it to show one action with a menu of related ones. The extra options stay hidden, which cuts visual complexity. It works alone or beside buttons, icon buttons and button groups [M3: split-button/guidelines, Usage].
- It is made of a leading button (an icon, a label, or both) and a trailing button that holds the menu arrow [M3: split-button/specs, Anatomy]. The leading button is a [button](buttons.md); the trailing one is the same kind and size as it.
- Five sizes, the same as buttons and icon buttons: extra small, small (default), medium, large, extra large. Scale it up on a large window, or for emphasis on a small one [M3: split-button/overview; split-button/guidelines, Usage].
- Four colour kinds: elevated, filled, tonal, outlined. There is no text kind [M3: split-button/specs, Configurations].
- It opens a menu: [menus.md](menus.md). M3 allows other components, such as a card; the CMS opens a menu only, and does not modify the menu in unusual ways [M3: split-button/guidelines, Usage "Avoid modifying the menu in unusual ways"].
- Material 3 Expressive has it; baseline M3 does not [M3: split-button/specs, Variants]. M3 lists its web implementation as unavailable, so the CMS follows the specs and guidelines [M3: split-button/overview, Availability & resources].

## Specs

Tokens `md.comp.split-button.<size>.*` in `docs/m3-tokens/`, declared as `--mo-comp-split-button-<size>-*` in `theme/styles/tokens/material/comp/split-button.css` [M3: split-button/specs, Tokens & specs]. The container shape is full at every size and the space between the two buttons is 2dp.

| Size | Height | Inner corner | Inner corner hovered or pressed | Leading button space (start, end) | Arrow icon | Trailing button space (start, end) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Extra small | 32dp | 4dp | 8dp | 12dp, 10dp | 22dp | 13dp, 13dp |
| Small | 40dp | 4dp | 12dp | 16dp, 12dp | 22dp | 13dp, 13dp |
| Medium | 56dp | 4dp | 12dp | 24dp, 24dp | 26dp | 15dp, 15dp |
| Large | 96dp | 8dp | 20dp | 48dp, 48dp | 38dp | 29dp, 29dp |
| Extra large | 136dp | 12dp | 20dp | 64dp, 64dp | 50dp | 43dp, 43dp |

The extra small split button's outer corner is 50%. When the menu is open the trailing button's inner corner is 50%: it turns fully round [M3: split-button/specs, Tokens & specs, size sets].

- **Colour.** The kinds use the button colours and state layers: [buttons.md](buttons.md), *Specs*. The colour does not change when the menu is open; only a state layer applies, unlike a toggle button [M3: split-button/specs, Color].
- **Menu.** The menu sits 4dp from the split button, aligned with the trailing button when it fits. When it does not fit, it aligns to one of the button's sides (top or bottom, left or right). Always align it with an edge of the button [M3: split-button/guidelines, Behavior, Menu placement].
- **Motion.** The trailing arrow turns 180° inwards when the menu opens and closes, with the standard motion scheme, not the expressive one, and the button takes the round shape [M3: split-button/guidelines, Behavior].
- **Target.** Each button needs a 48 x 48dp target; extra small and small are lower than 48dp, so the area around them reaches 48dp tall [M3: split-button/accessibility, Interaction & style]. The target area follows [buttons.md](buttons.md).
- **Classes:** `mo-split-button` (the whole); `mo-split-button__leading` and `mo-split-button__trailing` (each also has the Button's classes: `mo-button`, `mo-is-<kind>`, `mo-is-<size>`); `mo-split-button__arrow`; `mo-split-button__menu` (the theme's `mo-menu`) [`theme/ui/SplitButton.tsx`; `docs/class-names.md`].
- **Props** (`SplitButton`): `kind` (`filled` default, `tonal`, `elevated`, `outlined`), `size` (the Button's), `icon`, `label`, `href` (the leading button becomes a link), `menuLabel`, `open` (draws it open; the editor), `disabled`, `className`; the children are the menu's `MenuItem`s. Other attributes go on the leading button.

## Guidelines

- **Use the part.** Use `SplitButton` from `@theme/ui/SplitButton` on the site and `SiteSplitButton` from `src/themeUi.ts` in the editor. Never write a split button's markup or CSS [skill `developer`, *The hard rule: no own components*].
- **Leading label.** One or two words and an icon that matches the action. Never a very long label [M3: split-button/guidelines, Anatomy].
- **Trailing icon.** Always the expand and collapse arrow; never change it [M3: split-button/guidelines, Anatomy].
- **Together with other buttons.** A split button may be a different size from the buttons beside it: the most prominent control larger, secondary ones smaller [M3: split-button/guidelines, Usage].
- **Right-to-left.** The order of the two buttons mirrors [M3: split-button/guidelines, Anatomy].
- **Labels.** The leading button's accessible name is a button's. The trailing button's name says that it gives more choices for the main action and carries the expanded or collapsed state: for "Watch later", "More watch options". The page passes it as `menuLabel`, and the part sets `aria-expanded` and `aria-controls` [M3: split-button/accessibility, Labeling elements; `theme/ui/SplitButton.tsx`].
- **Focus.** Focus lands on the leading button, then the trailing one. Tab moves between them; Space and Enter activate [M3: split-button/accessibility, Initial focus and Keyboard navigation]. On the site `theme/ui/splitButton.script.ts` opens and closes the menu: a key opens it with focus on the first item, Arrow Down and Arrow Up open it on the first or last item and move between items, Home and End go to the ends, Escape and a choice close it and return focus to the arrow, a tap outside or focus leaving closes it [code: `theme/ui/splitButton.script.ts`].
- **Where it is used.** The part is in the theme and shown in the editor's *Developer › Parts* gallery. No standard block uses it; a block or an app that needs one uses this part [`src/ActionParts.tsx`].
- **A theme and an app.** A theme restyles it by setting the M3 tokens above on `:root`; an app uses `@theme/ui/SplitButton` only and passes `kind`, `size`, `icon`, `label`, `menuLabel` and menu items [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Menu placement.** M3 aligns the menu to the trailing button and, when there is no room, to a side of the button, top or bottom. The code always places it below, at the trailing end, 4dp away, with `position: absolute` and no flip; a split button near the bottom of the window can run off it [`theme/styles/ui/fab-menu.css` `.mo-split-button__menu`; M3: split-button/guidelines, Menu placement; MWG: `viewport-aware-dropdowns` (anchor positioning with `position-try-fallbacks`)].
- **Menu element.** MWG builds a popup from the Popover API and a command invoker (`commandfor`, `command="toggle-popover"`). The split button's menu is a `hidden` element opened by script [`theme/ui/splitButton.script.ts`; MWG: `menu`, *Open and position the menu*].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/split-button/overview, /specs, /guidelines, /accessibility · MWG: viewport-aware-dropdowns, menu (opening and positioning) · Every site: gets the same five sizes, four kinds and tokens; a theme restyles it through the M3 tokens and an app passes `kind`, `size`, `icon`, `label`, `menuLabel` and the menu items only.
