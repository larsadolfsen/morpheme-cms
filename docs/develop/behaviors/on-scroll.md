# On scroll

On scroll is the behavior that gives an app bar its on-scroll color once the page has scrolled under it, so a bar that is flat at the top separates itself from the content below. A bar that scrolls away with the page never takes it

```html
<header class="mo-app-bar mo-app-bar--small" data-stuck>
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
</header>
```

At the top of the page the bar has no `data-stuck` attribute and sits flat on the page's color. Once the page has scrolled and a bar that stays in view reaches the place where it sticks, the attribute is there, and the bar takes the on-scroll container color, line, and elevation of its [tokens](../../components/app-bar/small.md).

## Takeaways

- A behavior with no look of its own: the on-scroll color, line, and elevation are the app bar's tokens
- It folds a medium or large flexible app bar to the height of a small app bar as the page scrolls, in step with the scroll
- The same code runs in a site's header and in the editor's app bar
- The bar gets `data-stuck` when the page has scrolled and the bar is held at its place at the top, and loses it when the bar leaves that place
- A bar that is not sticky has nothing scrolling under it, so it never gets `data-stuck`

## How it works

`trackOnScroll(bar)` in `theme/behaviors/on-scroll/onScroll.ts` sets `data-stuck` on the bar while `scrollY` is above 0, the bar's `position` is `sticky` or `fixed`, and the bar has reached its `top` offset. A sticky bar that starts lower in the page gets it only when it gets there. The behavior checks once when it starts, and again on every `scroll` and `resize` event, with passive listeners, so a bar that is sticky from one breakpoint up follows it. It returns a function that removes the listeners and unfolds the bar.

| State | `data-stuck` | The bar |
| :--- | :--- | :--- |
| The page is at the top | Absent | Flat: the surface color |
| The page has scrolled, and the bar is not sticky or fixed | Absent | Flat: it scrolls away with the page |
| A sticky bar is still below the place where it sticks | Absent | Flat: it moves with the page |
| The page has scrolled, and the sticky or fixed bar is at that place | Present | On scroll: the surface container color, with its line and elevation |

## Folding

A medium or large flexible app bar folds to the height of a small app bar while the page scrolls:

1. The bar sticks
2. As the page scrolls on, the bar shrinks by the same distance, and the content follows it without jumping. The center fades and slides up under the sides
3. Once the page has scrolled by the height the bar loses, the behavior sets `data-collapsed`, and the center shows between the sides
4. On the way back up, the bar grows again over the same distance, and is at its full height where it started to stick, which for a bar at the top of the page is the top

The shrinking is a [scroll-driven animation](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) on the page's scroll. In a browser without it, or when the reader asks for reduced motion, the bar changes size at once when `data-collapsed` is set, and stays folded until the page is back where the bar started to stick.

A change of the window's width unfolds the bar and measures it again. A bar that is collapsed from the start keeps its `data-collapsed`.

## Stacking

Sticky bars that are siblings stack. The behavior sets `--mo-comp-app-bar-stack-offset` on each bar it tracks to the height of the sticky bars before it, and the app bar's styles use it as the bar's `top`, so a sticky bar stops under the ones above. A static bar between them scrolls away with the page. A hide-on-scroll bar doesn't count towards the offset.

## Use it

1. In a React component, pass `trackScroll` to the [app bar](../../components/app-bar/code.md#on-scroll). It starts the behavior when the bar mounts and stops it when the bar goes
2. In a script, import it and pass the bar: `import trackOnScroll from '@theme/behaviors/on-scroll/onScroll'`, then `trackOnScroll(bar)`
3. Style `[data-stuck]` with the app bar's on-scroll tokens, and give it no value of your own

## Read more

- [Layers](../layers.md#behaviors): how a behavior differs from a component and a block
- [App bar](../../components/app-bar/overview.md#scroll-behavior): the bar that attaches it
- [Applying states](https://m3.material.io/foundations/interaction/states/applying-states) and the [app bar's specs](https://m3.material.io/components/top-app-bar/specs) in Material 3, for the scroll states

## What's missing

- A bar inside a scrolling container instead of the page: it follows the page's scroll today

## Open questions

None.
