# Group heading

The markup, classes, and tokens of a group heading, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-group-heading` |
| Tokens | `--mo-comp-group-heading-*` |

## Markup

A group heading is a heading element, `h2` unless the page's levels need another:

```html
<h2 class="mo-group-heading" id="connected">Connected apps</h2>
```

## Tokens

To change the group heading in your theme, set these tokens in its `styles/global.css`. Material 3 has no group heading, so the base theme builds it from the title small type and the `on-surface-variant` color role, which are the fallbacks below.

```css
:root {
  --mo-comp-group-heading-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-group-heading-padding-inline: var(--mo-ref-space-200);
  --mo-comp-group-heading-margin-bottom: var(--mo-ref-space-100);
}
```

## Use a group heading in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Import `GroupHeading` from `@theme/ui/GroupHeading`
2. Put it right above the group's list, with the group's name as its text
3. Give it an `id`, and name the list with `aria-labelledby` set to that `id`
4. Set `as` when the page's heading levels need `h3` or `h4`

```tsx
import GroupHeading from '@theme/ui/GroupHeading';

export function ConnectedApps({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <GroupHeading id="connected">{title}</GroupHeading>
      <ul className="mo-list" aria-labelledby="connected">{children}</ul>
    </section>
  );
}
```

## Use a group heading in a theme

A theme changes a group heading by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the group heading, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-group-heading-color: var(--mo-sys-color-primary);
  --mo-comp-group-heading-padding-inline: var(--mo-ref-space-300);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Typography](../../styles/typography.md), for the title small type

## What's missing

None.

## Open questions

None.
