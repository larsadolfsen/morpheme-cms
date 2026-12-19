# Layout overview

Adaptive design changes a layout's structure and components to fit the person, the device, and how the window is used

- Start with a phone and grow to a desktop
- Panes adapt in three ways: show and hide, levitate, reflow
- Components adapt in three ways: resize, show and hide, change presentation
- A component adapts to its own container, not only to the window

## What adaptive means

A responsive layout scales one design to fit any screen. An adaptive layout also changes what it shows, so each size gets the layout that works best on it. A layout adapts to:

- **People:** their settings, like text size and [density](../grids-spacing/density.md)
- **Devices:** a phone, a foldable, a tablet, a laptop, or a large monitor
- **Usage:** a person resizes the window, rotates the device, or splits the screen

Morpheme designs mobile first. Compact is the base, and each change starts at a [breakpoint](../breakpoints/overview.md) and holds for every larger one. A site accepts touch, a pointer, and a keyboard at every size, because a phone can have a keyboard and a desktop can have a touch screen.

## Adaptive strategies for panes

| Strategy | What happens | Example |
| :--- | :--- | :--- |
| Show and hide | A pane enters or leaves as space changes | The supporting pane shows beside the text from expanded |
| Levitate | A pane floats or docks above the content | A [modal side sheet](../../../components/side-sheet/modal.md) or a [bottom sheet](../../../components/bottom-sheet/overview.md) |
| Reflow | Panes move to a new place | The supporting pane sits below the text on compact |

See [Panes](../scaffold/panes.md) for how each is used.

## Adapting components

A component adapts to the pane or container it's in, so the same component works in a wide primary pane and in a narrow supporting pane.

- **Resize:** a card grows with its pane, and a button hugs its label or fills its container
- **Show and hide:** a list item shows its description only when there is room
- **Change presentation:** an extended FAB becomes a FAB, and a navigation rail collapses or expands
- **Swap:** a block's `breakpoints` swap its component at a column count, like a list at 4 columns and a data table at 12. See [Block breakpoints](../breakpoints/overview.md#block-breakpoints)

## Inside a component

A component's layout follows its own container, because a supporting pane or a pane makes a component narrower than the window.

- **Container queries:** a component uses `@container` for its own layout, and `@media` only for what depends on the window or the person, like `prefers-reduced-motion`. A block's own `breakpoints` count the grid columns it covers instead. See [Window and columns](../breakpoints/overview.md#window-and-columns)
- **Viewport units:** a height that depends on the window uses `dvh`, not `vh`, so a phone's address bar doesn't break it
- **Type and space:** `clamp()` with a font-relative unit, so text keeps its range on extreme windows
- **Intrinsic sizing:** `minmax()`, `fr`, and `gap` come before fixed widths, so there are fewer breakpoints to write

A card whose media moves beside its text once its pane is wide enough:

```css
.mo-pane {
  container: pane / inline-size;
}

@container pane (inline-size > 30rem) {
  .mo-card--outlined {
    flex-direction: row;
  }
}
```

## Read more

- [Layout overview](overview.md) and [Parts of layout](parts-of-layout.md), the other pages of this section
- [Breakpoints](../breakpoints/overview.md), for the five sizes and the questions to ask at each
- [Performance](../../../develop/performance.md), for sizes and loading
- [Adaptive design](https://m3.material.io/foundations/layout/layout-overview/adaptive-design) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- The name of the container each pane and component declares, and which components read a pane's width

## Open questions

None.
