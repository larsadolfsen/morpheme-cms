# Expandable list

An expandable list shows items whose `description` opens and closes under the item's `name`, drawn from an `ItemList` block with `view: expand`.

```block
"@type": ItemList
view: expand
name: Questions
url: /faq/
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
  - name: Is there a free plan?
    description: Yes. One site with a Morpheme address is free.
    url: /pricing/
```

## Not a Material 3 component

Material 3 has no Expandable list component. Its components index lists none, so an expandable list is built from the Material 3 part it uses: Lists.

- Lists give the row's text styles, height, padding and focus. "Expand and collapse" is an interaction of a list, and it has its own token set, List - Expand.
- Morpheme's choice is to draw each item as one row that opens in place. Lists describe list items that contain other list items and expand in a folder-like manner. Morpheme's items contain a `description`, not other items.

Mapping a part's value onto an expandable list is Morpheme's choice, and the pages say "inferred" where they do it. See [Specs](specs.md#tokens).

## The element it is

The behavior comes from the HTML element, not from Material 3 and not from script. Each item is a native `<details>` with a `<summary>`. This is Morpheme's choice:

- The `<summary>` is the item's name. A click, a tap, or Enter or Space on it opens and closes the item.
- The closed text is in the HTML.
- No script is needed to open and close an item.

A list with one action in each item uses arrow-key navigation. An expandable list doesn't. See [Accessibility](accessibility.md#keyboard).

## When to use it

These guidelines are Morpheme's choice:

- Use an expandable list when people scan the names and read the text of only a few items, such as questions and answers.
- Use a [list](../list/overview.md) when every item's text should be visible at once.
- Use a [table](../table/overview.md) when people compare items by one or more values.

## How it relates to the List

The [List](../list/overview.md) draws `view: list`. An expandable list draws `view: expand`. Both read the same item fields, and the List page's own sentence about `expand` points here. The two share Material 3's Lists part, and the Expandable list adds the List - Expand token set. See [Collections](../../develop/collections.md#views).

| `view` | Component | Item text |
| :--- | :--- | :--- |
| `list` | [List](../list/overview.md) | `description` is always visible |
| `expand` | Expandable list | `description` is hidden until the item opens |

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `expand` | Expandable list |

The other views of an `ItemList` draw other components, so a list of items can change its look without changing its data. See [Collections](../../develop/collections.md#views).

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | the accessible name of the group (`aria-label`) |
| `ItemList` `url` | a "Show all" link after the items |
| item `name` | the `<summary>` text |
| item `description` | the text that opens |
| item `icon` or `image` | before the name, in the `<summary>` |
| item `url` | a link inside the `<details>`, after the `description`, so it shows only when the item is open (Morpheme's choice) |

Nothing about which items start open, or whether one open item closes another, is stored. The theme chooses the variant and the layout. See [Specs](specs.md#what-it-reads).

## HTML

A theme draws the stored data above as native `<details>` elements.

```html
<section class="mo-expandable-list" aria-label="Questions">
  <details>
    <summary>Can I use my own domain?</summary>
    <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
  </details>
  <details>
    <summary>Is there a free plan?</summary>
    <p>Yes. One site with a Morpheme address is free.</p>
    <a href="/pricing/">Read more</a>
  </details>
</section>
<a href="/faq/">Show all</a>
```

Wrap the entire accordion in a `<section>` element with an accessible name from `aria-label` or `aria-labelledby`. The label is the `ItemList`'s `name`. See [Collections](../../develop/collections.md#the-list-itself).

## Tokens

An expandable list has no tokens of its own. It takes the List - Expand tokens and the tokens of the List parts it uses. The mapping is inferred, and [Specs](specs.md#tokens) says where each value comes from.

```css
.mo-expandable-list {
  border-radius: var(--mo-list-expand-container-shape);
}

.mo-expandable-list details[open] {
  background-color: var(--mo-list-expand-expanded-list-item-container-color);
}

.mo-expandable-list details[open] summary::after {
  background-color: var(--mo-list-expand-expanded-list-item-trailing-icon-container-color);
}
```

## Read more

- [Lists overview](https://m3.material.io/components/lists/overview) in Material Design 3: the list part an expandable list is built from.
- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the List - Common and List - Expand token sets.
- [Specs](specs.md): anatomy, fields, states, measurements and tokens.
- [Guidelines](guidelines.md): what to put in an expandable list and how it adapts.
- [Accessibility](accessibility.md): what the base theme guarantees and what a theme must keep.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- Modern Web Guidance, HTML guide, "Disclosures: Details and Summary": how to wrap an accordion in a `<section>` with an accessible name, why a link or button doesn't go directly in a `<summary>`, and the list semantics of a `<ul>`.
