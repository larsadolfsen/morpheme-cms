# Expandable list

What an expandable list's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Keys:** each row is a native `details` with a `summary`, so the browser handles the keyboard and the open state without script. Enter or Space opens and closes a row
- **Name:** the `summary` text is the `item`'s `name`, so a screen reader announces the name people see. The trailing icon is hidden from screen readers
- **Find in page:** the text of a closed row is in the page, with `hidden="until-found"`, so the browser finds it and opens the row that holds it. Searching with the browser's own search works on every row
- **Read more:** the Read more button in an open row is a native link

## Keep it when you extend it

A block or part built on the expandable list keeps these guarantees when it follows these rules:

1. Keep the `details` and `summary` elements, so the browser handles the keys
2. Show more than a color change between closed and open
3. Give each `summary` a 48 by 48 pixel target and a visible focus indicator
4. Use no motion when a person asks for less

```html
<ul class="mo-list mo-list--not-prose mo-list--expand mo-block-accordion">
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
</ul>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/lists/accessibility) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
