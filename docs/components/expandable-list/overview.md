# Expandable list

An expandable list shows items whose `description` opens and closes under the item's `name`, drawn from an `ItemList` block with `view: expand`.

```block
"@type": ItemList
view: expand
variant: standard
name: Questions
url: /faq/
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
  - name: Is there a free plan?
    description: Yes. One site with a Morpheme address is free.
    url: /pricing/
```

## Variants

A writer picks a variant with `variant`. The value is Material 3's name for the variant in kebab case. When `variant` is left out, the expandable list is `standard`.

| `variant` | What a person sees |
| :--- | :--- |
| `standard` (default) | The rows sit on the page with a line between them. An open row gets a surface of its own. |
| `segmented` | Each row is on its own surface. |

Both variants open and close the same way. Material 3's Lists overview says "Choose between standard and segmented styles". To pick the second one, write `variant: segmented`.

## What a writer can set

These settings are in words, because schema.org and Material 3 have no name for them:

- How many rows show at first. A writer can limit the rows, and the rest sit behind a Show more button.
- One text button under the last row.
- What leads each row: an icon, or an avatar, a square image or a landscape image.
- One column. The rows sit in as many columns as fit the width of the list, and a writer can turn that off.
- One row open at a time. This is on by default, and a writer can turn it off so that several rows stay open.
- Every row is closed at the start.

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
| `ItemList` `name` | the name of the whole list |
| `ItemList` `url` | where to see all its items |
| `ItemList` `variant` | the variant: `standard` or `segmented` |
| item `name` | the `<summary>` text |
| item `description` | the text that opens |
| item `icon` | a leading icon before the name, in the `<summary>` |
| item `image` | a leading image before the name, in the `<summary>`, as an avatar, a square or a landscape image |
| item `url` | a Read more text button inside the `<details>`, after the `description`, so it shows only when the item is open (Morpheme's choice) |

See [Specs](specs.md#what-it-reads).

## HTML

The stored data above is drawn as native `<details>` elements in a `<ul>`. The `<ul>` has the class `mo-block-accordion`, and the `segmented` variant adds `mo-block-accordion__segmented`. Every `<details>` in the list has the same `name`, so the browser keeps one open at a time.

```html
<ul class="mo-list mo-is-not-prose mo-list__expand mo-block-accordion">
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
        </div>
      </div>
    </details>
  </li>
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Is there a free plan?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. One site with a Morpheme address is free.</p>
        </div>
        <div class="mo-block-accordion__row-links">
          <a class="mo-button mo-is-text" href="/pricing/">Read more</a>
        </div>
      </div>
    </details>
  </li>
</ul>
```

An icon before the name is an `<svg>` with the class `mo-block-accordion__lead`. When a writer turns the multi-column layout off, the `<ul>` has `data-columns="one"`.

## Tokens

An expandable list has no tokens of its own. It takes the List - Expand tokens and the tokens of the List parts it uses. The mapping is inferred, and [Specs](specs.md#tokens) says where each value comes from.

```css
.mo-block-accordion {
  border-radius: var(--mo-list-expand-container-shape);
}

.mo-block-accordion .mo-list__item-expand[open] {
  background-color: var(--mo-list-expand-expanded-list-item-container-color);
}

.mo-block-accordion .mo-list__item-expand[open] .mo-list__item-expand-icon {
  background-color: var(--mo-list-expand-expanded-list-item-trailing-icon-container-color);
}
```

## Read more

- [Specs](specs.md): anatomy, fields, states, measurements and tokens.
- [Guidelines](guidelines.md): what to put in an expandable list and how it adapts.
- [Accessibility](accessibility.md): what an expandable list keeps.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- Modern Web Guidance, HTML guide, "Disclosures: Details and Summary": how to wrap an accordion in a `<section>` with an accessible name, why a link or button doesn't go directly in a `<summary>`, and the list semantics of a `<ul>`.
- [Lists overview](https://m3.material.io/components/lists/overview) in Material Design 3: the list part an expandable list is built from.
- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the List - Common and List - Expand token sets.
