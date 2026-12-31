# Banner

What a banner's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmark:** the banner is a `region` landmark named "Notice". It's never a live region, because it doesn't change while the page is open
- **Closing:** the close button is a `button` named "Close", after the text and any other button
- **Its end:** a banner past its unpublish time isn't written to the page at all

## Keep it when you extend it

A block or part built on the banner keeps these guarantees when it follows these rules:

1. Use a `section` named "Notice", so the landmark comes with it
2. Never make it a live region, because the message does not change while the page is open
3. Leave showing and hiding it to Morpheme, so a banner whose time is over isn't in the page

```html
<section class="mo-banner" aria-label="Notice">
  <svg aria-hidden="true">…</svg>
  <p class="mo-banner__text">We're closed on 24 December.</p>
  <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close" command="--close" commandfor="n4c8"><svg aria-hidden="true">…</svg></button>
</section>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
