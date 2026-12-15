# Search

What a search's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the field's name is its hint text, like "Search pages"
- **Keys:** the arrow keys move through the results, Enter opens one, and Escape closes the search view
- **Contrast:** the search bar and its surroundings differ in contrast by 3:1 or more, and so do its hint text and its container

## Keep it when you extend it

A block or part built on the search keeps these guarantees when it follows these rules:

1. Name the field with its hint text, in `aria-label`
2. Use the arrow keys for the results, Enter to open one, and Escape to close the view
3. Keep contrast of 3:1 or more between the bar and its surroundings
4. Show only results the visitor may see

```html
<div class="mo-search-bar" role="search">
  <svg aria-hidden="true">…</svg>
  <input type="search" aria-label="Search pages" placeholder="Search pages" role="combobox" aria-expanded="false" aria-controls="search-results">
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/search/accessibility) of searchs in Material 3

## What's missing

None.

## Open questions

None.
