# Split button

Split buttons open a menu to give people more options related to an action.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-split-button` |
| Tokens | `--mo-comp-split-button-small-*` |

## Example

The HTML of a split button that publishes a page:

```html
<div class="mo-split-button mo-is-filled">
  <button type="button" class="mo-button">Publish</button>
  <button type="button" class="mo-icon-button" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
    <span class="mo-icon" aria-hidden="true">keyboard_arrow_down</span>
  </button>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/split-button/overview):

- Use a split button to show an action with a menu of related actions.
- A split button has the same sizes as buttons and icon buttons, from extra small to extra large.

## Where Morpheme uses it

- **Editor:** Only the parts gallery shows a split button. No screen uses it yet.
- **Site:** The site doesn't use it.

## Markup

The leading button is a `button`. The trailing button opens a [menu](../menu/overview.md) and has `aria-expanded`:

```html
<ul id="publish-menu" class="mo-menu" role="menu">
  <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Schedule</button></li>
</ul>
```

## Tokens

To change the small split button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.split-button.small.json`.

```css
:root {
  --mo-comp-split-button-small-container-height: 40px;
  --mo-comp-split-button-small-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-small-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-small-inner-corner-corner-size: var(--mo-sys-shape-corner-value-extra-small);
  --mo-comp-split-button-small-leading-button-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-split-button-small-leading-button-trailing-space: var(--mo-sys-measurement-space150);
  --mo-comp-split-button-small-trailing-button-icon-size: 22px;
  --mo-comp-split-button-small-trailing-button-leading-space: 13px;
  --mo-comp-split-button-small-trailing-button-trailing-space: 13px;
  --mo-comp-split-button-small-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-small-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-small-trailing-button-inner-corner-selected-corner-size: 50;
}
```

## Accessibility

- The leading button's name is its label. The trailing button's name says that it opens more choices, like "More ways to publish", and `aria-expanded` gives its state.
- Tab moves between the two buttons. Space or Enter activates the focused one.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every split button.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/split-button/overview), [Specs](https://m3.material.io/components/split-button/specs), [Guidelines](https://m3.material.io/components/split-button/guidelines), and [Accessibility](https://m3.material.io/components/split-button/accessibility) of split buttons in Material 3

## Notes

- The code's colors are `splitButtonKinds` in `theme/ui/SplitButton.tsx`. Material 3 gives a split button the five sizes of a button, and this page shows the small one.
