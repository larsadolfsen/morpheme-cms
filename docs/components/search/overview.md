# Search

Search lets people enter a keyword or phrase to get relevant information.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-search` |
| Tokens | `--mo-comp-search-bar-*`, `--mo-comp-search-view-*` |

## Example

The HTML of a search bar:

```html
<div class="mo-search-bar" role="search">
  <span class="mo-icon" aria-hidden="true">search</span>
  <input type="search" aria-label="Search pages" placeholder="Search pages" role="combobox" aria-expanded="false" aria-controls="search-results">
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/search/overview):

- Use search to move through a product with queries.
- A search bar can have a leading search icon, hint text, and trailing icons.
- Show suggestions or results in a list below the search bar while people type.

## Where Morpheme uses it

- **Editor:** A search bar at the top of a screen opens the command palette, as Ctrl+K does. The search in a media provider, like a stock photo library, uses a search bar too.

## Markup

The search bar's field is a `combobox`. The search view is a `listbox` of results, and the focused result is in `aria-activedescendant`:

```html
<ul id="search-results" class="mo-search-view mo-is-docked" role="listbox" aria-label="Pages">
  <li role="option" id="r1" aria-selected="true">Vegan lasagne</li>
</ul>
```

## Tokens

To change the search bar and search view in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.search-bar.json` and `docs/m3-tokens/md.comp.search-view.json`.

```css
:root {
  --mo-comp-search-bar-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-search-bar-hover-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-search-bar-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-search-bar-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-search-bar-pressed-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-search-bar-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-search-bar-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-search-bar-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-leading-icon-leading-icon-label-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-trailing-icon-label-trailing-icon-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-contained-leading-margin: var(--mo-sys-measurement-space300);
  --mo-comp-search-bar-contained-trailing-margin: var(--mo-sys-measurement-space300);
  --mo-comp-search-bar-container-height: 56px;
  --mo-comp-search-bar-contained-motion-spring: var(--mo-sys-motion-spring-fast-spatial);
  --mo-comp-search-bar-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-search-bar-contained-leading-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-avatar-size: 30px;
  --mo-comp-search-bar-contained-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-avatar-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-search-bar-contained-no-actions-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-contained-no-actions-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-icon-size: 24px;
  --mo-comp-search-bar-contained-icon-label-gap: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-contained-avatar-target-size: 48px;
  --mo-comp-search-bar-supporting-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-bar-contained-trailing-actions-gap: var(--mo-sys-measurement-space0);
  --mo-comp-search-bar-supporting-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-bar-contained-trailing-actions-leading-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-supporting-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-bar-contained-trailing-actions-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-supporting-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-bar-supporting-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-bar-input-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-bar-input-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-bar-input-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-bar-input-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-bar-input-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-bar-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-search-view-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-search-view-contained-background-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-search-view-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-search-view-header-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-view-header-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-view-header-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-view-header-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-view-divider-color: var(--mo-sys-color-outline);
  --mo-comp-search-view-docked-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-search-view-full-screen-header-container-height: 72px;
  --mo-comp-search-view-docked-header-container-height: 56px;
  --mo-comp-search-view-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-view-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-view-leading-icon-leading-icon-label-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-view-trailing-icon-label-trailing-icon-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-view-full-screen-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-search-view-header-supporting-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-view-header-supporting-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-view-header-supporting-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-view-header-supporting-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-view-header-supporting-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-view-header-input-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-view-header-input-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-view-header-input-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-view-header-input-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-view-header-input-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-view-contained-leading-margin: var(--mo-sys-measurement-space150);
  --mo-comp-search-view-contained-trailing-margin: var(--mo-sys-measurement-space150);
  --mo-comp-search-view-contained-docked-bar-results-gap: var(--mo-sys-measurement-space25);
  --mo-comp-search-view-contained-docked-results-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-search-view-contained-docked-bar-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-search-view-contained-full-screen-bar-container-height: 56px;
  --mo-comp-search-view-contained-icon-label-gap: var(--mo-sys-measurement-space50);
  --mo-comp-search-view-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
}
```

## Accessibility

- The field's name is its hint text, like "Search pages".
- The arrow keys move through the results, Enter opens one, and Escape closes the search view.
- The search bar keeps at least 3:1 contrast with what's around it, and its hint text with its container.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every result and control in search.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/search/overview), [Specs](https://m3.material.io/components/search/specs), [Guidelines](https://m3.material.io/components/search/guidelines), and [Accessibility](https://m3.material.io/components/search/accessibility) of search in Material 3

## Notes

- The code has a contained and a divided style, `searchKinds` in `theme/ui/Search.tsx`.
