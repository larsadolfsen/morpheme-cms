# Steps

Steps show each entry of an `ItemList` as a numbered step of a process, in order

- Use steps for a process where the order matters
- Each step is an entry, so steps share the data of every other entry block
- A step's number comes from its place in the list
- Material 3 has no steps component, so this is Morpheme's own component

## Variants

There is one steps variant.

| Variant | `componentType` |
| :--- | :--- |
| Steps | `Steps` |

## When to use a steps

1. Use steps for instructions, such as install, write, and publish
2. Use a [list](../list/overview.md) for entries whose order does not matter
3. Use a [card](../card/overview.md) when each entry needs media and its own surface
4. Use an [expandable list](../expandable-list/overview.md) when the text of each entry should open on demand

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Number | `position` | The step's number |
| Title | `name` | The step's heading |
| Text | `description` | The step's text |

## Example

A `Steps` block with one step, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "item": { "@type": "HowToStep", "name": "Install", "description": "Run the installer and open the editor." } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `HowToStep`
- [List](../list/overview.md), for entries whose order doesn't matter

## What's missing

- How steps use `columnSpan`, so they can sit on the grid, like side by side on a wide screen. That needs a redesign of the component first

## Open questions

None.
