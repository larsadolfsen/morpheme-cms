# List

What a list's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a list is a native `ul`, named by the heading right above the block with `aria-labelledby`. The block stores no name of its own
- **Links:** a row with a `url` is a native link. Tab moves to each link in turn, Enter follows it, and Space scrolls the page: a native link keeps the browser's and the screen reader's own behavior
- **No selection:** a list without links isn't interactive and has no key handling. A list draws no selection, so it has no list box or option roles
- **Link names:** a row's label and supporting text sit inside its link, so together they name the link. Rows that link to different pages need different names
- **Images:** icons are hidden from screen readers. A leading image's alt text is its `description`, and an image marked `decorative` gets an empty `alt`
- **Focus:** the focus indicator uses `--mo-comp-list-focus-indicator-color`

## Keep it when you extend it

A block or part built on the list keeps these guarantees when it follows these rules:

1. Use a native `ul` named by the heading right above the block
2. Use an `a` element for a row with a `url`, and nothing interactive for a row without one
3. Give rows that link to different pages different names
4. Hide icons from screen readers, and give an image its alt text or mark it decorative
5. Never add list box or option roles

```html
<h2 id="guides">Guides</h2>
<ul class="mo-list mo-block-list" aria-labelledby="guides">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/get-started/">
      <span class="mo-list__item-leading mo-list__item-leading-image">
        <img src="/media/getting-started.webp" alt="" class="mo-list__item-image" loading="lazy">
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Getting started</span>
        <span class="mo-list__item-supporting">Build a first site in minutes.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
</ul>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## What's missing

None.

## Open questions

None.
