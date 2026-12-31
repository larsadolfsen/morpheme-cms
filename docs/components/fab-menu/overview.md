# FAB menu

A FAB menu lists the related actions of a FAB, like making a page or a post

- Use a FAB menu when the main action has two to six related choices
- A FAB menu opens from a FAB, never from an extended FAB
- In the editor, the editor builds it from the actions of the screen
- On the site, an [action button](../../data/globals.md#morphemes-promotions) with two to six actions shows as a FAB menu

## When to use a FAB menu

1. Use a FAB menu when the main action of a screen has several closely related choices
2. Use a [FAB](../fab/overview.md) when the action is only one
3. Use an [extended FAB](../extended-fab/overview.md) for one action that needs a label
4. Use a [menu](../menu/overview.md) for actions that don't come from a FAB

## Anatomy

A FAB menu has a FAB that opens it and a list of items. The FAB becomes the close button while the menu is open.

| Part | Shown as |
| :--- | :--- |
| FAB | The button that opens the menu, and then closes it |
| Items | One link or button for each action, with an icon and a label |
| List | The items, in order, above the FAB |

## Example

A FAB menu that makes a page or a post:

```html
<div class="mo-fab-menu mo-fab-menu--primary">
  <button type="button" class="mo-fab mo-fab--primary-container" aria-expanded="false" aria-controls="create" aria-label="New">
    <svg aria-hidden="true">…</svg>
  </button>
  <ul id="create" class="mo-fab-menu__list" hidden>
    <li><a class="mo-fab-menu__item" href="/editor/new/page/"><svg aria-hidden="true">…</svg>Page</a></li>
    <li><a class="mo-fab-menu__item" href="/editor/new/post/"><svg aria-hidden="true">…</svg>Post</a></li>
  </ul>
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Extended FAB data](../extended-fab/data.md), for the action button that the site shows as a FAB menu
- [Overview](https://m3.material.io/components/fab-menu/overview), [Specs](https://m3.material.io/components/fab-menu/specs), [Guidelines](https://m3.material.io/components/fab-menu/guidelines), and [Accessibility](https://m3.material.io/components/fab-menu/accessibility) of FAB menus in Material 3

## What's missing

None.

## Open questions

None.
