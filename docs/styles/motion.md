# Motion

The motion tokens: the springs that time every movement, with their values in the base theme

A component reads the tokens by name, so it fits every theme:

```css
.notice {
  transition: opacity var(--mo-sys-motion-spring-fast-effects);
}
```

## Tokens

A theme changes a value in its `styles/global.css`. A token it doesn't set keeps the base theme's value below. A token marked "Morpheme's choice" is one of Morpheme's own.

| Token                                             | Role              | Base theme                         |
| :------------------------------------------------ | :---------------- | :--------------------------------- |
| `--mo-sys-motion-ease`                            | Morpheme's choice | Its fallback where it is read      |
| `--mo-sys-motion-ease-quick`                      | Morpheme's choice | Its fallback where it is read      |
| `--mo-sys-motion-spring-default-effects`          | Morpheme's choice | `240ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-default-effects-duration` | Morpheme's choice | `240ms`                            |
| `--mo-sys-motion-spring-default-spatial`          | Morpheme's choice | `320ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-default-spatial-duration` | Morpheme's choice | `320ms`                            |
| `--mo-sys-motion-spring-fast-effects`             | Morpheme's choice | `150ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-fast-effects-duration`    | Morpheme's choice | `150ms`                            |
| `--mo-sys-motion-spring-fast-spatial`             | Morpheme's choice | `230ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-fast-spatial-duration`    | Morpheme's choice | `230ms`                            |
| `--mo-sys-motion-spring-slow-effects`             | Morpheme's choice | `330ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-slow-effects-duration`    | Morpheme's choice | `330ms`                            |
| `--mo-sys-motion-spring-slow-spatial`             | Morpheme's choice | `490ms cubic-bezier(0.2, 0, 0, 1)` |
| `--mo-sys-motion-spring-slow-spatial-duration`    | Morpheme's choice | `490ms`                            |

## Scroll effects

A writer chooses a block's scroll effect in the editor, with `scrollEffect` on the block. Without it, the block has none. `breakpoints` can set another from a block of more columns up, like none at compact and parallax from large.

| `scrollEffect` | What the visitor sees                                                                                                                                   |
| :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `None`         | The block sits still while the page scrolls                                                                                                             |
| `Reveal`       | The block fades in and rises a little, once, as it reaches the window. It uses `--mo-sys-motion-spring-slow-spatial`                                    |
| `Parallax`     | The block's image moves slower than the page, by at most a few percent of its height, so the block seems to sit behind the text. Only `transform` moves |

- **Scroll-driven:** each effect uses CSS scroll-driven animation, `animation-timeline: view()`, where the browser has it. Elsewhere `Reveal` runs once when the block is seen, and `Parallax` doesn't move
- **Reduced motion:** with `prefers-reduced-motion: reduce`, every block shows at once with no effect. A site's calm motion scheme turns them off the same way
- **Without JavaScript:** a block is always visible, so a reader that doesn't run scripts still sees all of it
- **Reading progress:** the header can show a thin bar at its lower edge that fills as the page scrolls, with the header's `readingProgress` set to `true`. It's a linear [progress indicator](../components/progress-indicator/overview.md) driven by `animation-timeline: scroll()`, and the page's own heading, not the bar, tells a screen reader where the visitor is
- **Already built in components:** a [carousel](../components/carousel/overview.md)'s items change shape as they scroll past, and a [dialog](../components/dialog/overview.md)'s header lifts with an elevation as its content scrolls under it. Both follow the same rules

A block that reveals, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2k7",
  "componentType": "FilledCard",
  "scrollEffect": "Reveal",
  "breakpoints": { "large": { "scrollEffect": "Parallax" } }
}
```

## Page transitions

Going from one page of the site to another, the old page fades into the new one as a cross-document view transition, in CSS only, with `@view-transition { navigation: auto }`. It lasts `--mo-sys-motion-spring-default-effects-duration`, doesn't run on the first visit, and is off with `prefers-reduced-motion: reduce`. A browser without it shows the next page at once.

## Read more

- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Themes](../develop/themes.md), for how a theme changes a token
- [Motion](https://m3.material.io/styles/motion/overview) in Material 3, for how to use the style

## What's missing

None.

## Open questions

None.

<!-- Generated by scripts/gen-styles-pages.mjs from the theme's token files. Don't edit: run npm run gen:styles-pages. -->
