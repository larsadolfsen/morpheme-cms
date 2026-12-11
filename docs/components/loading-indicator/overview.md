# Loading indicator

A loading indicator shows that something is on its way during a short wait, without saying how much is left.

The HTML of a loading indicator while the editor loads a site's colors:

```html
<span class="mo-loading-indicator" role="progressbar" aria-label="Loading colors"></span>
```

## Where Morpheme uses it

- In the editor: short waits, like loading a brand's colors, and inside a busy button. A contained loading indicator sits on its own container
- The site stores nothing for it. It's part of the editor's screens and the theme's parts, not of the content

## Markup

A loading indicator has the `progressbar` role with no value, so a screen reader reads it as busy. A contained one has the `mo-loading-indicator__contained` container:

```html
<span class="mo-loading-indicator mo-loading-indicator__contained" role="progressbar" aria-label="Refreshing page"></span>
```

## Tokens

A theme that uses the loading indicator fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.loading-indicator.json`, which resolves every token to a value.

```css
:root {
  --mo-comp-loading-indicator-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-loading-indicator-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-loading-indicator-contained-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-loading-indicator-contained-active-indicator-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-loading-indicator-active-indicator-size: 38px;
  --mo-comp-loading-indicator-container-height: 48px;
  --mo-comp-loading-indicator-container-width: 48px;
  --mo-comp-loading-indicator-container-shape: var(--mo-sys-shape-corner-full);
}
```

## Accessibility

- A loading indicator has the `progressbar` role and a name that says what loads, like "Loading colors"
- It isn't a tab stop
- It only moves while something loads, and stops for people who ask for reduced motion

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/loading-indicator/overview), [Specs](https://m3.material.io/components/loading-indicator/specs), [Guidelines](https://m3.material.io/components/loading-indicator/guidelines), and [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) of loading indicators in Material 3
