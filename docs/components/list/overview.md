# List

A list shows items as a continuous, vertical index of text and images, drawn from an `ItemList` block with `view: list`.

```block
"@type": ItemList
view: list
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
    url: /security/
```

## When to use it

People use lists to find a specific item and act on it, so items should be short and easy to scan. Use a list when:

- each item has a short title and at most a few lines of text
- the items have a logical order, such as alphabetical or numerical
- the item can link to a page

Use [cards](https://m3.material.io/components/cards) when each item needs a large image or several actions. See [Collections](../../develop/collections.md#views) for every view.

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `list` | List |

The other views of an `ItemList` draw other components, so a list of items can change its look without changing its data. See [Collections](../../develop/collections.md#views). The `expand` view shows items that open to show their `description`. It's an [Expandable list](../expandable-list/overview.md), not a List, and expanding lists have their own token set.

## What it reads

The `list` view reads the fields every item shares. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as |
| :--- | :--- |
| `name` | label text |
| `description` | supporting text |
| `image` | leading image |
| `icon` | leading icon |
| `url` | the item links to this address |

A list draws links or plain items, never a selection control. See [Specs](specs.md#what-it-reads).

## What a writer can set

- Limit how many rows show. The rest sit behind a Show more button.
- Add one text button under the last row.
- Choose what leads an item that has an `image`: an avatar, a square image or a landscape image.
- Turn the multi-column layout off, so the rows always sit in one column.

## Variants

A writer picks a variant with `variant`. A list without a `variant` is `standard`.

| `variant` | Use it | Page |
| :--- | :--- | :--- |
| `standard` | for rows with square corners that stand on the page. | [Baseline list](baseline.md) |
| `segmented` | for rows that each sit on a surface of their own, with a small gap between them. | [Baseline list](baseline.md) |

The variant is a visual choice and doesn't change how a list behaves.

## In Material 3

Material 3 lists these resources for the component:

| Type           | Resource                                | Status      |
| :------------- | :-------------------------------------- | :---------- |
| Design         | Design Kit (Figma)                      | Available   |
| Implementation | Flutter                                 | Available   |
| Implementation | Jetpack Compose                         | Available   |
| Implementation | Jetpack Compose: Expressive             | Available   |
| Implementation | Android Views (MDC-Android)             | Available   |
| Implementation | Android Views (MDC-Android): Expressive | Available   |
| Implementation | Web                                     | Available   |
| Implementation | Web: Expressive                         | Unavailable |

Under **M3 Expressive update**, Material 3 says that lists have a new segmented visual style, an improved selection treatment and support for slots, and records one update:

- **December 2025:** an expressive list was added and is recommended for new designs, and the baseline list is still available. New visual styles: standard or segmented, highlighted selection states and flexible slots. Supported platforms: Android Views (MDC-Android) and Jetpack Compose.

Morpheme draws its own markup and CSS. The `standard` and `segmented` variants above are the two visual styles of the one List component.

## Read more

- [Specs](specs.md): anatomy, states, fields and tokens.
- [Guidelines](guidelines.md): what to put in a list and how it adapts.
- [Accessibility](accessibility.md): what a list keeps.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the list variants and when to use them.
- [Cards](https://m3.material.io/components/cards) in Material Design 3: the component for items with a large image or several actions.
