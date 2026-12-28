# Filterable

Filterable is the behavior that narrows a list to the entries that have the keywords a visitor chooses with filter chips

```html
<div data-filterable>
  <div data-filter-chips hidden>
    <button type="button" data-keyword="vegan" aria-pressed="false">Vegan</button>
    <button type="button" data-keyword="spicy" aria-pressed="false">Spicy</button>
    <button type="button" data-filter-clear hidden>Clear keywords</button>
  </div>
  <p data-filter-count data-template="Dishes shown: {count}" aria-live="polite"></p>
  <ul data-filter-items>
    <li data-keywords='["vegan","spicy"]'>Red lentil curry</li>
    <li data-keywords='["vegan"]'>Leek soup</li>
  </ul>
  <p data-filter-empty hidden>No dishes have all these keywords.</p>
</div>
```

Choosing "Spicy" hides the soup, and choosing it again shows both dishes. The buttons in a real block are [filter chips](../../components/chip/filter.md).

## Takeaways

- A behavior with no look of its own: the chips are the chip component's, and the entries are whatever the list draws
- Several chosen keywords narrow the list together: an entry shows only when it has all of them
- A chip that would leave the list empty is disabled
- The chosen keywords stand in the page's address, so a link or a reload keeps them
- Without JavaScript, the chips stay hidden and every entry shows

## How it works

A page loads `theme/behaviors/filterable/filterable.script.ts` only when it has an element with `data-filterable`. The script shows the chips, reads each entry's keywords once, and then sets the `hidden` attribute of each entry when a chip is pressed.

| A visitor | What happens |
| :--- | :--- |
| Presses a chip | The chip gets `aria-pressed="true"`, and the entries without its keyword are hidden |
| Presses a chosen chip | The keyword is removed from the filter |
| Presses the clear button | Every entry shows, the button hides, and the focus moves to the first chip |
| Opens or reloads an address that ends in `#keywords=vegan,spicy` | The filter starts with those keywords. A keyword that has no chip is ignored |

- **History:** a choice replaces the address and adds no step, so the browser's Back button leaves the page
- **Many chips:** chips that need more than two lines become one line that scrolls sideways

The rules are pure functions in `filterRules.mjs`, so a test can check them without a browser.

## Data

The markup carries everything the behavior reads:

| Attribute | On | Required | What it does |
| :--- | :--- | :--- | :--- |
| `data-filterable` | The element around the chips and the list | Yes | Turns the behavior on |
| `data-filter-chips` | The element around the chips, which starts `hidden` | Yes | Shows when the script runs |
| `data-keyword` | Each chip, a `button` | Yes | The keyword the chip stands for |
| `data-filter-items` | The list | Yes | Its direct children are the entries |
| `data-keywords` | Each entry | No | Its keywords, as a JSON array of text. An entry without it has none |
| `data-filter-clear` | A `button`, which starts `hidden` | No | Removes every keyword. It shows while a keyword is chosen |
| `data-filter-count` | An element with `aria-live="polite"` | No | Says how many entries show after a change. Its `data-template` is the text, with `{count}` for the number |
| `data-filter-empty` | An element, which starts `hidden` | No | Shows when no entry matches |

## Use it

1. Render the chips with the [chip](../../components/chip/code.md) component as filter chips, each with its `data-keyword`
2. Put the attributes in the table on your block's own elements
3. Turn it on from a setting of the block, like `filterBy`, so a block without the setting has no `data-filterable`

## Accessibility

- Each chip is a `button` with `aria-pressed`, so a screen reader says whether it's chosen, and Space and Enter press it
- The count is read out after each change, and not when the page opens
- Hidden entries leave the tab order, because they have the `hidden` attribute
- Give the chips a group name, as the chip set does, so a visitor hears what they filter

## Read more

- [Filter chip](../../components/chip/filter.md), for the chips and when to use them
- [Layers](../layers.md#behaviors): how a behavior differs from a component and a block
- [Chips in Material 3](https://m3.material.io/components/chips/guidelines), for when filter chips fit

## What's missing

- Filtering by `category`
- Two filtered lists on one page: they share the keywords in the address

## Open questions

None.
