# Group heading

A group heading names one group of list items on a page, like the connected apps on a settings page

- A group heading is a short heading in the title small type of Material 3
- Use one above each group of list items, so a long page reads in parts
- It stores nothing: the text comes from whoever draws it
- Apps and themes draw it with `mo-group-heading`, and a theme sets its color and spacing with tokens
- It is built only from Material 3 parts and their tokens

## When to use a group heading

1. Use a group heading above a [list](../list/overview.md) that holds one kind of item, like the apps you connected
2. Use the page's own heading, written in its text, for a section of a page. A group heading names a group inside a screen of an app
3. Use a [divider](../divider/overview.md) when a line separates the groups better than a name
4. Skip it when a page has only one group, because the page's title already names it

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Text | The name of the group, in the title small type |
| Inset | The room before the text, in line with the list item's own text |

## Example

A group heading above a list of connected apps:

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

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [List](../list/overview.md), the items a group heading names
- [Lists](https://m3.material.io/components/lists/overview) in Material 3, which has no heading for a group, so a group heading is built from its type scale and color roles

## What's missing

None.

## Open questions

None.
