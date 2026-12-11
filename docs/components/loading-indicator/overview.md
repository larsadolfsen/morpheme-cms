# Loading indicator

Loading indicators show the progress of a process for a short wait time.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-loading-indicator` |
| Tokens | `--mo-comp-loading-indicator-*` |

## Example

The HTML of a loading indicator while the editor loads a site's colors:

```html
<span class="mo-loading-indicator" role="progressbar" aria-label="Loading colors"></span>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/loading-indicator/overview):

- Use a loading indicator instead of an indeterminate circular progress indicator.
- Always tie it to a process that's running. Never use it as decoration.
- Don't use it for a process that gets a known length later.

## Where Morpheme uses it

- **Editor:** Loading indicators show short waits, like loading a brand's colors, and a button that's busy.

## Markup

A loading indicator has the `progressbar` role with no value, so a screen reader reads it as busy. A contained one has the `mo-loading-indicator__contained` container:

```html
<span class="mo-loading-indicator mo-loading-indicator__contained" role="progressbar" aria-label="Refreshing page"></span>
```

## Tokens

To change the loading indicator in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.loading-indicator.json`.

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

- A loading indicator has the `progressbar` role and a name that says what loads, like "Loading colors".
- It isn't a tab stop.
- It only moves while something loads, and stops for people who ask for reduced motion.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/loading-indicator/overview), [Specs](https://m3.material.io/components/loading-indicator/specs), [Guidelines](https://m3.material.io/components/loading-indicator/guidelines), and [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) of loading indicators in Material 3
