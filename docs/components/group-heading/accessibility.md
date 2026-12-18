# Group heading

What a group heading's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role:** a group heading has the `heading` role, from its `h2`, `h3` or `h4` element, so a screen reader lists it and jumps between groups
- **Focus:** a group heading never takes the focus
- **Name:** with an `id`, a list names itself from its group heading through `aria-labelledby`

## Keep it when you extend it

A block or part built on the group heading keeps these guarantees when it follows these rules:

1. Keep a heading element, and never replace it with a `div`
2. Choose the level from the page's outline, so no level is skipped
3. Name the group's list with `aria-labelledby`, set to the heading's `id`
4. Never put a group heading in the tab order

```html
<h2 class="mo-group-heading" id="connected">Connected apps</h2>
<ul class="mo-list" aria-labelledby="connected">
  <li>
    <div class="mo-list__item-container">
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Mailchimp</span>
      </span>
    </div>
  </li>
</ul>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
