# Expanded navigation rail

An expanded navigation rail is a wider column that shows each destination's icon beside its label, with room for sections

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-nav-rail` `mo-nav-rail--expanded` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-expanded-*`, `--mo-comp-nav-rail-item-*` |

## Example

The HTML of an expanded navigation rail:

```html
<nav class="mo-nav-rail mo-nav-rail--expanded" aria-label="Editor">
  <a class="mo-nav-rail__item" href="/editor/pages/" aria-current="page"><svg aria-hidden="true">…</svg>Pages</a>
  <p class="mo-nav-rail__section">Site</p>
  <a class="mo-nav-rail__item" href="/editor/settings/"><svg aria-hidden="true">…</svg>Settings</a>
</nav>
```

## Modal

On a narrow screen, a menu that uses the rail is a modal expanded rail. It opens over the page from the side the menu's `openFrom` names, left or right, and the menu button sits on that side. A writer chooses it in the editor, with a scrim behind it, and it shows one level of the menu at a time:

- **Header:** a back arrow, the level's name, and a button at the end that closes the rail. The top level has no back arrow, and its name is the menu's
- **Divider:** under the header
- **Destinations:** each with its icon and its label. A page with sub-pages opens its own level in the rail, with an arrow at the end of its row
- **A level's name:** links to its page, so the page itself is one tap away

The HTML of the level of a page with sub-pages:

```html
<div class="mo-nav-rail__scrim"></div>
<nav id="site-menu" class="mo-nav-rail mo-nav-rail--expanded mo-nav-rail--modal" aria-label="Main menu">
  <div class="mo-nav-rail__header">
    <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Back to Main menu"><svg aria-hidden="true">…</svg></button>
    <a class="mo-nav-rail__headline" href="/menu/">Menu</a>
    <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close menu" aria-controls="site-menu" aria-expanded="true">
      <svg aria-hidden="true">…</svg>
    </button>
  </div>
  <hr class="mo-divider" />
  <div class="mo-nav-rail__items">
    <a class="mo-nav-rail__item" href="/menu/lunch/"><svg aria-hidden="true">…</svg>Lunch</a>
    <button type="button" class="mo-nav-rail__item" aria-label="Dinner, with sub-pages">
      <svg aria-hidden="true">…</svg>Dinner<svg aria-hidden="true">…</svg>
    </button>
  </div>
</nav>
```

## Fold-out

A menu with `nesting: FoldOut` shows the sub-pages under their page, in the same list. The page's row has a fold button after it that opens and closes the sub-pages, and the rail keeps what you opened. A collapsed rail hides the fold button and the sub-pages:

- **Row:** `mo-nav-rail__row` holds the page's `mo-nav-rail__item` and its `mo-nav-rail__toggle`. The button has `aria-expanded` and a name like "Sub-pages of Dinner". The theme's script flips `aria-expanded` and the sub-pages' `hidden`
- **Sub-pages:** each is an `a` with `mo-nav-rail__subitem`, indented under the page, with `aria-current` on the open one

```html
<nav class="mo-nav-rail mo-nav-rail--expanded" aria-label="Main menu">
  <div class="mo-nav-rail__row">
    <a class="mo-nav-rail__item" href="/menu/dinner/" aria-current="page"><svg aria-hidden="true">…</svg>Dinner</a>
    <button type="button" class="mo-nav-rail__toggle" aria-expanded="true" aria-label="Sub-pages of Dinner">
      <svg aria-hidden="true">…</svg>
    </button>
  </div>
  <div>
    <a class="mo-nav-rail__subitem" href="/menu/dinner/starters/" aria-current="page">Starters</a>
    <a class="mo-nav-rail__subitem" href="/menu/dinner/mains/">Mains</a>
  </div>
</nav>
```

## As a block

The expanded navigation rail is also a block, so an editor can place a menu anywhere a block goes, like in the aside, a side sheet. This is what a navigation drawer is in other design systems, so there is no separate component for it.

- **Component:** an `ItemList` with `componentType: ExpandedNavigationRail`, like every [block](../../develop/blocks.md#components)
- **Entries:** its own entries, each with a `name`, a `url` or a page, and an `icon`, in one level. Or `source: site:menu`, which shows the site's `menu` global with all its levels
- **Levels:** with `site:menu`, the block takes its levels from the menu. `nesting` can be `DrillDown` or `FoldOut`, and `Panel` drills down, because a block has no header to open a panel in. `tabs` can be `Rail`, the tabs at the top of the block, and `Header` is the site's header only
- **Breakpoints:** `breakpoints` changes `nesting` and `tabs` per breakpoint, like on the menu. See [Layout](../../foundations/layout/breakpoints/overview.md#block-breakpoints)
- **Place:** it isn't modal and has no menu button, since the block holds the menu where the editor puts it. In a [modal side sheet](../side-sheet/modal.md), the sheet opens it
- **Look:** the same markup and tokens as above, without `mo-nav-rail--modal`

The block's data, as JSON in a page's `text` as `::block{#menu-aside}`:

```json
{
  "@type": "ItemList",
  "@id": "menu-aside",
  "componentType": "ExpandedNavigationRail",
  "source": "site:menu",
  "nesting": "FoldOut"
}
```

## Tokens

To restyle the expanded navigation rail, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token sets `md.comp.nav-rail`, `md.comp.nav-rail.expanded`, and `md.comp.nav-rail.item`.

```css
:root {
  --mo-comp-nav-rail-item-active-indicator-color: var(--mo-sys-color-secondary-container);
  --mo-comp-nav-rail-item-active-label-text-color: var(--mo-sys-color-secondary);
  --mo-comp-nav-rail-item-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-rail-item-active-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-rail-item-active-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-expanded-container-width-minimum: 220px;
  --mo-comp-nav-rail-expanded-container-width-maximum: 360px;
  --mo-comp-nav-rail-expanded-top-space: 44px;
  --mo-comp-nav-rail-expanded-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-nav-rail-expanded-modal-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-nav-rail-expanded-container-color: var(--mo-sys-color-surface);
  --mo-comp-nav-rail-expanded-modal-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-nav-rail-expanded-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-rail-expanded-modal-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-nav-rail-expanded-between-item-space: 0px;
  --mo-comp-nav-rail-expanded-vertical-trailing-space: 20px;
  --mo-comp-nav-rail-item-icon-size: 24px;
  --mo-comp-nav-rail-item-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-nav-rail-item-active-indicator-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-nav-rail-item-active-indicator-icon-label-space: var(--mo-sys-measurement-space100);
  --mo-comp-nav-rail-item-active-indicator-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-nav-rail-item-container-height: 64px;
  --mo-comp-nav-rail-item-short-container-height: 56px;
  --mo-comp-nav-rail-item-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-rail-item-container-vertical-space: var(--mo-sys-measurement-space75);
  --mo-comp-nav-rail-item-header-space-minimum: var(--mo-sys-measurement-space500);
}
```

## Read more

- [Navigation rail](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-rail/specs) and [Guidelines](https://m3.material.io/components/navigation-rail/guidelines) of navigation rails in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
