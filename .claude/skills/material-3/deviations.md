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
