# Focus ring

The focus ring shows a keyboard user which part has the focus, and it stays hidden for a mouse or a touch, so a click never leaves a ring behind

A text field that draws its ring on the container around it, only while the keyboard was last used:

```css
:root[data-mo-input='keyboard'] .mo-search-bar:has(.mo-search-bar__input:focus-visible) {
  box-shadow: inset 0 0 0 var(--mo-sys-state-focus-indicator-thickness) var(--mo-sys-state-focus-indicator-color);
}
```

- One behavior, one shared ring: every component draws the same focus indicator from the same tokens
- The behavior has no look of its own: it only records whether the keyboard or a pointer was used last
- A text field needs it: a browser shows `:focus-visible` on a text field after a click too
- A component attaches it once, and a theme never changes it

## How it works

`trackInputModality()` in `theme/behaviors/focus-ring/inputModality.ts` listens once for `keydown` and `pointerdown` on the document. It sets `data-mo-input` on the `html` element to `keyboard` or `pointer`, whichever came last. A key that only changes a modifier, like Shift or Control, doesn't count.

| Value of `data-mo-input` | Set by | Meaning |
| :--- | :--- | :--- |
| `keyboard` | any key except Shift, Control, Alt, and Meta | A component may draw its focus ring on a field |
| `pointer` | any pointer press | A component draws no ring on a field |

- **Call it more than once:** the first call starts the listeners, and the later ones do nothing
- **No document, no listeners:** on the server the call does nothing, so a component can call it while it renders

## Tokens

The ring is Material 3's focus indicator. Every component reads the same three system tokens, so a theme changes the ring everywhere by changing them:

| Token | Role |
| :--- | :--- |
| `--mo-sys-state-focus-indicator-color` | The ring's color |
| `--mo-sys-state-focus-indicator-thickness` | The ring's thickness |
| `--mo-sys-state-focus-indicator-outer-offset` | The gap between a part and its ring |

## Attach it to a component

1. Import `trackInputModality` from `@theme/behaviors/focus-ring/inputModality`
2. Call it once when the component starts: in `useEffect(trackInputModality, [])` for a React component, or at the start of the component's script
3. Draw the ring on a field's container only under `:root[data-mo-input='keyboard']`, together with `:focus-visible`
4. Give the ring the three tokens above and no value of your own

A part that is not a text field needs no behavior: the base style draws `:focus-visible` with the same tokens, and a browser shows that only for the keyboard.

## Read more

- [Layers](../layers.md#behaviors), for how a behavior differs from a component and a block
- [Accessibility](../../foundations/accessibility.md), for what every component guarantees a keyboard user
- [Design tokens](../../foundations/design-tokens.md), for how the `--mo-sys-` tokens are named
- [States](https://m3.material.io/foundations/interaction/states/applying-states) in Material 3, for the focused state

## What's missing

- Which components attach the behavior, and which field types need it
- A check that fails when a text field draws a ring without `data-mo-input`

## Open questions

None.
