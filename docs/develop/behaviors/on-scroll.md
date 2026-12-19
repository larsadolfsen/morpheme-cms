# On scroll

On scroll is the behavior that gives an app bar its on-scroll color once the page has scrolled under it, so a bar that is flat at the top separates itself from the content below. A bar that scrolls away with the page never takes it

```html
<header class="mo-app-bar mo-app-bar--small" data-stuck>
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
</header>
```

At the top of the page the bar has no `data-stuck` attribute and sits flat on the page's color. After the first pixel of scrolling the attribute is there on a bar that stays in view, and the bar takes the on-scroll container color, line, and elevation of its [tokens](../../components/app-bar/small.md).

## Takeaways

- A behavior with no look of its own: the on-scroll color, line, and elevation are the app bar's tokens
- The same code runs in a site's header and in the editor's app bar
- The bar gets `data-stuck` when the page has scrolled and the bar stays in view, and loses it at the top again
- A bar that is not sticky has nothing scrolling under it, so it never gets `data-stuck`

## How it works

`trackOnScroll(bar)` in `theme/behaviors/on-scroll/onScroll.ts` sets `data-stuck` on the bar while `scrollY` is above 0 and the bar's `position` is `sticky` or `fixed`. It checks once when it starts, and again on every `scroll` and `resize` event, with passive listeners, so a bar that is sticky from one breakpoint up follows it. It returns a function that removes the listeners.

| State | `data-stuck` | The bar |
| :--- | :--- | :--- |
| The page is at the top | Absent | Flat: the surface color |
| The page has scrolled, and the bar is not sticky or fixed | Absent | Flat: it scrolls away with the page |
| The page has scrolled, and the bar is sticky or fixed | Present | On scroll: the surface container color, with its line and elevation |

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
