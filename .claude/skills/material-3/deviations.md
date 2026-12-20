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

## Navigation sidebar

Components: navigation rail.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| The expanded navigation rail is a variant of the navigation rail | The expanded rail is also a block called the navigation sidebar, next to a navigation rail block for the collapsed rail | Lars: two blocks on the one Nav Rail component, and the site's main menu uses the sidebar block |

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

## FAB on scroll

Components: FAB, extended FAB.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| "FABs remain in place on scroll" (FAB, Guidelines: Scrolling) | The page's FAB (`data-fab`) scales out while the page scrolls down and back in when it scrolls up or reaches the end of the page, in CSS only (the root's scroll-state query), with only a fade for reduced motion. The footer's last row leaves room for it at its end | Lars: m3.material.io's own pages hide their FAB on scroll down and show it on scroll up, and a FAB in place covers the footer |

## Tap selects in the editor

Components: the editor's page selection (selection state, checkbox).

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| On touch, a long press enters selection mode and a tap adds more items (Foundations, Selection) | In the page editor, a tap selects: the first tap selects the block, the second tap selects the item. A long press stays free for pick up and move | Lars (2026-12-18): page blocks have no other tap action in the editor, and Material 3 reserves long press and drag for moving content |

## Navigation rail side

Components: navigation rail.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| The navigation rail is placed on the leading edge of the window | The component takes a `side`, leading by default or trailing | Lars (2026-12-19): the Nav Rail component can sit on either side |
