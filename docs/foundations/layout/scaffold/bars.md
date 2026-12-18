# Scaffold

Bars frame the page: the app bar sits at the top, and a navigation bar can sit at the bottom on compact and medium

- The app bar gives a page its title and one or two main actions
- A navigation bar switches between three to five main views on compact and medium
- A bar can span one pane or the whole window
- Keep primary content out of the safety region, the edge that system controls use

## App bar

The app bar is the `header` global. It names the page and holds one or two actions, like search or a way back. A site's header can show a small, medium flexible, or large flexible app bar, and change it at each breakpoint. See [App bar](../../../components/app-bar/overview.md) and [Block breakpoints](../breakpoints/overview.md#header-footer-and-supporting-pane).

## Navigation bar

A navigation bar switches between three to five main views at the bottom of a compact or medium window. The base theme and the editor use the [navigation rail](rails.md) instead, and another theme can use the [navigation bar](../../../components/navigation-bar/overview.md).

## Safety region

The safety region is the strip at the edge of a screen where the system draws its own controls, like the status bar or the gesture bar. A bar sits next to it, and content stays out of it. A page does this with `viewport-fit=cover` and `env(safe-area-inset-*)`:

```css
.mo-app-bar {
  padding-block-start: env(safe-area-inset-top);
}
```

## Read more

- [Overview](overview.md), [Rails](rails.md), and [Panes](panes.md), the other pages of this section
- [App bar](../../../components/app-bar/overview.md) and [Navigation bar](../../../components/navigation-bar/overview.md), for the components in the bar regions
- [Bars](https://m3.material.io/foundations/layout/scaffold/bars) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
