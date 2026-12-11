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

An item has no stored selection, so a list draws links or plain items, never a selection control. See [Specs](specs.md#what-it-reads).

## Variants

There are two kinds of list:

| Variant | Use it | Page |
| :--- | :--- | :--- |
| Expressive lists | for new designs. They have round corners, more flexible styling, highlighted selection states and customizable slots. | [Expressive list](expressive.md) |
| Baseline lists | when you want square corners and standard colors. Material 3 marks them "Not recommended" in Expressive. | [Baseline list](baseline.md) |

A list is drawn in the standard or the segmented style. The style is a visual choice and doesn't change how a list behaves, and the segmented style is for Expressive lists.

## Read more

- [Lists](https://m3.material.io/components/lists) in Material Design 3: the list variants and when to use them.
- [Cards](https://m3.material.io/components/cards) in Material Design 3: the component for items with a large image or several actions.
- [Specs](specs.md): anatomy, states, fields and tokens.
- [Guidelines](guidelines.md): what to put in a list and how it adapts.
- [Accessibility](accessibility.md): what the base theme guarantees.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
