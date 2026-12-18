# Scaffold

The scaffold is the page's frame: bars at the top and bottom, rails at the edges, and one to three panes between them

- Three kinds of region: bars, rails, panes
- Fill the regions nearest the edge first, then the panes
- A pane is a container, so its components adapt to its width
- The classes below are the same in every theme

## Regions

| Region | Holds | Page |
| :--- | :--- | :--- |
| Bars | The app bar, and the optional navigation bar | [Bars](bars.md) |
| Rails | The navigation rail, and controls beside the panes | [Rails](rails.md) |
| Panes | The page's content | [Panes](panes.md) |

## Code

| Part | Class | Element |
| :--- | :--- | :--- |
| Scaffold | `mo-scaffold` | `body`, a column at least as tall as the window (`min-block-size: 100dvh`) |
| Panes region | `mo-scaffold__panes` | `main`, which grows to fill the space between the bars and the footer |
| Pane | `mo-pane` | One pane |
| Fixed pane | `mo-pane--fixed` | A pane whose width doesn't change with the space |
| Supporting pane | `mo-pane--supporting` | A pane that supports the primary pane, like a table of contents |

The bars and rails are components with classes of their own: [app bar](../../../components/app-bar/code.md), [navigation rail](../../../components/navigation-rail/code.md), [navigation bar](../../../components/navigation-bar/code.md), and [footer](../../../components/footer/code.md).

1. Render the page as a `body` with `mo-scaffold`
2. Put the app bar first, so it frames the page, and the footer last
3. Render a `main` with `mo-scaffold__panes`, and put each pane in it as an element with `mo-pane`
4. Give the first pane the page's text. Give a pane that supports it `mo-pane--supporting`, and `mo-pane--fixed` when its width is set
5. Make each pane a container (`container-type: inline-size`), so its components adapt to the pane, not the window
6. Put a rail beside `main`, in the same order a person reads

## Example

A scaffold with a collapsed navigation rail and one pane:

```html
<body class="mo-scaffold">
  <header class="mo-app-bar mo-app-bar--small">…</header>
  <nav class="mo-nav-rail mo-nav-rail--collapsed" aria-label="Main">…</nav>
  <main class="mo-scaffold__panes">
    <article class="mo-pane">…</article>
  </main>
  <footer class="mo-footer">…</footer>
</body>
```

## Read more

- [Bars](bars.md), [Rails](rails.md), and [Panes](panes.md), the other pages of this section
- [Layout overview](../layout-overview/overview.md), for what the regions are
- [Scaffold](https://m3.material.io/foundations/layout/scaffold) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Where the footer sits among the regions, because Material 3 has no footer region
- Where a rail sits in the source order, so the page reads the same in each breakpoint

## Open questions

None.
