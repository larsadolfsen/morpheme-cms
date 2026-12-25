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

On a narrow screen, a menu that uses the rail is a modal expanded rail. It opens over the page from the side of its block, leading or trailing, since many sites open their menu from the trailing side. The menu button sits on that side. A writer chooses it in the editor, with a scrim behind it, and it shows one level of the menu at a time:

- **Header:** a back arrow, the level's name, and a button at the end that closes the rail. The top level has no back arrow, and its name is the menu's
- **Divider:** under the header
- **Destinations:** each with its label, and its icon when it has one. An item without an icon shows its text only. An item with sub-pages opens its own level in the rail, with an arrow at the end of its row
- **A level's name:** links to its page, so the page itself is one tap away. An item with no link shows its label only
- **New tab:** a destination that opens in a new tab has the `open_in_new` icon after its label

The HTML of the level of a page with sub-pages, with a destination that opens in a new tab:

```html
<div class="mo-nav-rail__scrim" popover="manual"></div>
<nav id="site-menu" class="mo-nav-rail mo-nav-rail--expanded mo-nav-rail--modal" aria-label="Main menu" popover="manual">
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
    <a class="mo-nav-rail__item" href="https://example.com/gift-cards/" target="_blank" rel="noopener">
      <svg aria-hidden="true">…</svg>Gift cards<svg aria-hidden="true">…</svg>
    </a>
  </div>
</nav>
```

## As a block

The expanded navigation rail is also a block, the navigation sidebar, which shows only the expanded rail, so a menu can go anywhere a block goes. A site's main menu is this block. It is what a navigation drawer is in other design systems, so there is no separate component for it. The [collapsed navigation rail](collapsed.md#as-a-block) is a block of its own.

- **Component:** an `ItemList` with `componentType: NavigationSidebar`, like every [block](../../develop/blocks.md#components). The value is Morpheme's choice
- **Entries:** its own entries, each with a `name`, a `url` or a page, and optionally an `icon`, in one level. Or it shows any [menu](../../develop/content-types.md#globals) with all its levels, which its `source` names by `@id`, like `{ "@id": "k7d2" }`
- **Levels:** when the block shows a menu, it takes its levels from that menu. `nesting` can be `DrillDown` or `FoldOut`. `tabs` can be `Rail`, the tabs at the top of the block
- **Breakpoints:** `breakpoints` changes `nesting` and `tabs` per breakpoint. See [Layout](../../foundations/layout/breakpoints/overview.md#block-breakpoints)
- **Place:** it always has a menu button that shows it, and it always acts like a traditional sidebar. On compact and medium windows the button opens it as a modal over the page, with a scrim. From expanded windows up the button opens it as a standard sidebar beside the content. A sidebar you open there stays open, also on the next page, until you close it. Material 3 puts modal drawers on compact and medium windows and standard drawers from expanded up
- **Side:** in an app bar's left or right area, the area sets the side, and the block has no side setting there. Anywhere else, `side` is `Leading` or `Trailing`, and without it `Leading`. The sidebar's modal opens from that edge, its menu button sits on it, and the layout puts the block there. The value is Morpheme's choice, in the layout's leading and trailing, so it mirrors in right-to-left languages
- **Icons:** the sidebar has the rail's [menu button icons](overview.md#anatomy): `menu` on the button that opens it, and `menu_open` on the button that closes it
- **Look:** the same markup and tokens as above

The block's data, as JSON in a page's `text` as `::block{#menu-aside}`:

```json
{
  "@type": "ItemList",
  "@id": "menu-aside",
  "componentType": "NavigationSidebar",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" },
  "nesting": "FoldOut",
  "side": "Trailing"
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
- [Navigation drawer guidelines](https://m3.material.io/components/navigation-drawer/guidelines) in Material 3, for which window sizes use a modal drawer and which a standard one

## What's missing

None.

## Open questions

None.
