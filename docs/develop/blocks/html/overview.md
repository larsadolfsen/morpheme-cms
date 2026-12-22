# HTML block

The HTML block adds a piece of HTML to a page, like a video or a calendar from another service

- Inserted as **HTML code**, in the Developer group
- Stores one text, the HTML
- It never changes into another block
- For what no other block shows, like a booking calendar

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Special. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **HTML code**, in the Developer group |
| `componentType` | `None` |
| Dynamic | No |

A block is a pattern a person meets as one thing, and a [component](../../layers.md#the-layers) is a part it is built from.

## When to use it

1. Use **HTML code** for a piece of another service's embed code that no other block shows
2. Use [Video](../video/overview.md) for a video on YouTube or Vimeo, which loads no outside code before it plays

## Example

An HTML block, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "b5h1",
  "text": "<div class=\"booking\" data-service=\"calendar\"></div>"
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- How the frontend makes the code safe, and which elements and attributes it keeps

## Open questions

- Which schema.org type and field store the HTML block, since schema.org has no type for a piece of HTML?
