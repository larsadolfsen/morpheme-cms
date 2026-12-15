# Steps

What a steps's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **List:** steps are a native `ol`, so a screen reader announces the number of steps and each step's place
- **Keys:** steps have no tab stop and no arrow-key handling, and a step isn't selectable

## Keep it when you extend it

A block or part built on the steps keeps these guarantees when it follows these rules:

1. Use a native `ol`, so the count and the places come with it
2. Hide the drawn number with `aria-hidden="true"`, because the list already numbers the steps
3. Keep the heading level that fits the page
4. Keep the contrast of the text and the number

```html
<ol class="mo-block-steps">
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">1</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Install</h3>
      <p class="mo-block-steps__step-text">Run the installer and open the editor.</p>
    </div>
  </li>
</ol>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
