# Deviations from Material 3

Morpheme builds on Material 3, and its design is its own. This file records, for the people who build Morpheme, each place where a component behaves differently from what m3.material.io prints, with its reason. It isn't published: morpheme.dev describes Morpheme on its own terms, and documents every component Morpheme has, whether Material 3 has it or not. A component Material 3 doesn't have, like the banner or the footer, isn't a deviation.

## Native links

Components: card, button group, carousel, list.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Space or Enter activates a focused item | An item with a `url` is a native `a` link: Enter follows it, and Space scrolls the page | Google's Modern Web Guidance, Morpheme's source for how code is built: a native link keeps the browser's and the screen reader's own behavior |

## Modal navigation rail side

Components: navigation rail.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A modal navigation rail opens from the left (start) side | On a compact window, the site's menu can open from the left or the right, chosen in the editor with the menu's `openFrom`, `Left` by default | Lars: a menu that opens from the right is a pattern sites commonly use |

## Lightbox

Components: card, carousel, full-screen dialog.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| No lightbox or image viewer | A full-screen dialog opened from a card or carousel image with `lightbox: true`, with a close icon button, previous and next icon buttons, and a count | Galleries are a common pattern on sites, and the parts are Material 3's: the full-screen dialog and icon buttons |

## Tabs in the navigation rail

Components: navigation rail, tabs.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A navigation rail holds destinations, and tabs switch views inside a page | With `tabs`, a row of tabs in the header or at the top of the rail switches which section's destinations the rail lists | Documentation sites group a large menu into sections this way, and each tab and destination is still a Material 3 part |

## Fold-out and panel menus

Components: navigation rail, menu.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A rail's destinations are one level, and sub-levels open in menus | `nesting` can fold sub-pages out in the rail, or open a wide panel of columns from a header link | Sites with many pages need both, and the editor chooses per window size |

## Breakpoints of a block's contents

Components: every block that has `breakpoints`.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Breakpoints are window size classes, and Material Web writes its width rules as media queries | The page frame and navigation follow the window. A block's options, items, and columns follow the width of its pane, with the same five widths written as container queries | Lars (frontend and backend): the breakpoints follow Material 3, and a block follows its pane, so a side pane on a large screen is compact. A pane beside a supporting pane is narrower than the window, and Google's Modern Web Guidance (size-aware styling) builds a component from its own width. Material 3 prints no container breakpoints, so the widths are its window ones. `srcset` and `sizes` stay on the window |
