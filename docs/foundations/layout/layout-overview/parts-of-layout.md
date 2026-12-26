# Layout overview

A layout is made of a window, a grid, a scaffold of bars, rails, and panes, and the way those panes are grouped and aligned

- Every layout fits inside a window of any size
- The grid sets columns, and the scaffold's parts sit on it
- A pane holds all content, and a layout has one to three panes
- Panes group by space alone, or by color and outline
- Alignment lines keep margins and placement the same across a site

## Windows

A window is the frame that holds a site. It changes size when a person resizes the browser, rotates a phone, unfolds a foldable, or splits the screen, so a layout never assumes one size. See [Adaptive design](adaptive-design.md).

## Grids

The [layout grid](../grids-spacing/grids.md) is the base of every layout. It groups related content in columns, keeps spacing the same, creates focal points for the main action, and lines up bars, rails, and panes. Its column count, column width, and gap change at each [breakpoint](../breakpoints/overview.md).

## Scaffold

The [scaffold](../scaffold/overview.md) divides the window into three kinds of region:

| Region | Holds |
| :--- | :--- |
| [Bars](../scaffold/bars.md) | The app bar at the top, and the optional navigation bar at the bottom |
| [Rails](../scaffold/rails.md) | The edge regions beside the panes, like the navigation rail |
| [Panes](../scaffold/panes.md) | The content: one to three panes |

## Containment

Panes group their content in one of two ways:

- **Implicit:** the pane has no container, so space alone shows what belongs together. The page's text is an implicit group
- **Explicit:** a container color or an outline sets the pane apart, like an outlined card or a filled side sheet. The `containerColor` of an entry sets it. See [Color](../../../data/entries-and-item-types.md#color)

[Spacing](../grids-spacing/spacing.md) says when to use which.

## Drag handles

A drag handle resizes a pane, or folds a fixed pane away so a two-pane layout becomes one. A site's panes have a fixed or flexible width and no drag handle.

## Rulers

Rulers are shared alignment lines: the margin, the title, and the start of the content. A site keeps them the same on every page, so a title and the content below it line up across the site.

## Example

A page with a header, a menu, a primary pane, and a supporting pane, as the markup a theme renders. Each part sits in its own region:

```html
<body class="mo-scaffold">
  <header class="mo-app-bar mo-app-bar--small">…</header>
  <nav class="mo-nav-rail mo-nav-rail--collapsed">…</nav>
  <main class="mo-scaffold__panes">
    <article class="mo-pane">…</article>
    <div class="mo-pane mo-pane--fixed mo-pane--supporting">
      <aside class="mo-sheet mo-sheet--side mo-sheet--standard">…</aside>
    </div>
  </main>
  <footer class="mo-footer">…</footer>
</body>
```

## Read more

- [Layout overview](overview.md) and [Adaptive design](adaptive-design.md), the other pages of this section
- [Scaffold: Overview](../scaffold/overview.md), for the classes in the example
- [Parts of layout](https://m3.material.io/foundations/layout/layout-overview/parts-of-layout) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- The names of the rulers, and which of them a theme can change

## Open questions

None.
