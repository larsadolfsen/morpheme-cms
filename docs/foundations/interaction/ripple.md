# Ripple

The ripple is a behavior that draws a wave of the pressed state from where a person pressed a component until it covers the component

```html
<button class="mo-button mo-is-filled" type="button">Save</button>
```

Press this button and the ripple adds a layer at the end of it, and a wave inside the layer:

```html
<button class="mo-button mo-is-filled" type="button">
  Save
  <span class="mo-ripple" aria-hidden="true">
    <span class="mo-ripple__wave"></span>
  </span>
</button>
```

## Takeaways

- A behavior with no look of its own: the wave's color, opacity, and timing are tokens
- Starts at the pointer, or in the middle for a key press
- Fades when the person lets go, after at least 225 ms
- Skips a disabled component and anything inside a disabled one
- Replaces the pointed-at state layer, so the two never add up
- With reduced motion the wave doesn't grow: it fades in and out over the whole component

## Where it acts

The ripple reads the document's pointer events, so a component doesn't call it. It acts on these components, and on the elements of a component that a person can press:

| Component | Pressed element |
| :--- | :--- |
| [Button](../../components/button/overview.md), [icon button](../../components/icon-button/overview.md), [FAB](../../components/fab/overview.md), [extended FAB](../../components/extended-fab/overview.md) | The component |
| [Chip](../../components/chip/overview.md) | The chip when it's a link or a button, its action when it holds more than one, and its remove button |
| [Menu](../../components/menu/overview.md), [tabs](../../components/tabs/overview.md) | A menu item, a tab |
| [Navigation bar](../../components/navigation-bar/overview.md), [navigation rail](../../components/navigation-rail/overview.md) | The item's indicator, or its icon when the indicator is hidden |
| Navigation drawer | An item, a sub-item, and a toggle |
| [List](../../components/list/overview.md) | A list item that is a link, a button, or a label, and an item with a control |
| [Card](../../components/card/overview.md) | A card that is a link or a button |
| [Date picker](../../components/date-picker/overview.md), [time picker](../../components/time-picker/overview.md) | A day, a year, a menu item, the period button |

## How it acts

1. A press on a listed component starts a wave at the pointer. A key press that activates a component with a visible focus ring starts it in the middle
2. On touch, the wave starts after 150 ms, so scrolling doesn't draw one. A tap starts it at once on release
3. The wave grows to cover the component's shape, and the layer takes its corner radius from the component
4. The wave fades when the person lets go, leaves the component, or cancels, and stays at least 225 ms
5. Several presses draw several waves in the same layer, and the layer goes when the last wave is gone

Pressing a disabled component, a component with `aria-disabled="true"`, or one inside a disabled `fieldset` or list item draws nothing.

## Tokens

A theme changes the ripple with these tokens, set on a component or on `:root`:

| Token | What it sets | Value in the base theme |
| :--- | :--- | :--- |
| `--mo-comp-ripple-colour` | The wave's color | The component's text color |
| `--mo-comp-ripple-opacity` | The wave's opacity. `0` turns the ripple off | `--mo-sys-state-pressed-state-layer-opacity` |
| `--mo-comp-ripple-duration` | How long the wave takes to grow | `450ms` |
| `--mo-comp-ripple-fade` | How long the wave takes to fade | `375ms` |

The script sets `--mo-comp-ripple-size`, `--mo-comp-ripple-from`, `--mo-comp-ripple-to`, and `--mo-comp-ripple-scale` on each wave. A theme never sets them.

## Markup

The script adds the layer and its waves, and a component never writes them. They have no role and no text, so a screen reader skips them:

- **Layer:** `span.mo-ripple`, with `aria-hidden="true"`, the last child of the pressed element
- **Wave:** `span.mo-ripple__wave`, with the `data-released` attribute once the person lets go

A component that the ripple acts on has `position: relative`, so the layer can sit over it.

## Use the ripple

1. Draw with the theme's components. The ones in the table above get the ripple, and a component of your own doesn't
2. Start the behavior once per page: `import ripples from '@theme/behaviors/ripple/ripple.script'`, then call `ripples()`. A second call does nothing
3. Set the tokens above on your block's class to change the ripple for its components only

```css
.mo-block-cards {
  --mo-comp-ripple-duration: 300ms;
  --mo-comp-ripple-opacity: 0.08;
}
```

## Read more

- [Layers](../../develop/layers.md#behaviors): how a behavior differs from a component and a block
- [Button](../../components/button/code.md): the markup and tokens of a component the ripple acts on
- [Design tokens](../design-tokens.md): how a theme fills `--mo-` tokens
- [Motion](../../styles/motion.md): the springs and durations other movements use
- [Material 3: Applying states](https://m3.material.io/foundations/interaction/states/applying-states): the pressed state and its ripple

## What's missing

- Where the page starts the ripple on a site: the `ripples()` call is made by the editor today
- The `--mo-comp-ripple-colour` token is spelled `colour`, where Material 3 spells it `color`
- Which components inherit the pressed state, as Material 3 lists them: app bars, badges, dialogs, menus as a whole, sheets, and tabs as a whole don't, but their actionable parts do

## Open questions

- Should the ripple be its own `foundations/interaction` section with long press and the focus ring, or one page for each behavior under `develop`?
