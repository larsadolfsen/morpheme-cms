# Split button

A split button is a button for the main action joined to a button that opens a menu of related actions.

The HTML of a split button that publishes a page:

```html
<div class="mo-split-button mo-is-filled">
  <button type="button" class="mo-button">Publish</button>
  <button type="button" class="mo-icon-button" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
    <span class="mo-icon" aria-hidden="true">keyboard_arrow_down</span>
  </button>
</div>
```

## Where Morpheme uses it

- In the editor: only the parts gallery, under Parts › UI components. No screen of the editor uses it yet
- The site doesn't use it

## Markup

The leading button is a `button`. The trailing button opens a [menu](../menu/overview.md) and has `aria-expanded`:

```html
<ul id="publish-menu" class="mo-menu" role="menu">
  <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Schedule</button></li>
</ul>
```

## Tokens

A theme that uses the small split button fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.split-button.small.json`, which resolves every token to a value.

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

- The leading button's name is its label. The trailing button's name says that it opens more choices, like "More ways to publish", and `aria-expanded` gives its state
- Tab moves between the two buttons. Space or Enter activates the focused one
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every split button

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/split-button/overview), [Specs](https://m3.material.io/components/split-button/specs), [Guidelines](https://m3.material.io/components/split-button/guidelines), and [Accessibility](https://m3.material.io/components/split-button/accessibility) of split buttons in Material 3

## Notes

- The code's colors are `splitButtonKinds` in `theme/ui/SplitButton.tsx`. Material 3 gives a split button the five sizes of a button, and this page shows the small one
