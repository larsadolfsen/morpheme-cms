# Motion

The motion tokens: the springs, easings, and durations that time every movement, with their values in the base theme

A component reads the tokens by name, so it fits every theme:

```css
.notice {
  transition: opacity var(--mo-sys-motion-spring-fast-effects);
}
```

## Tokens

A theme changes a value in its `styles/global.css`. A token it doesn't set keeps the base theme's value below. A token marked "Morpheme's choice" is one of Morpheme's own.

| Token                                             | Role              | Base theme                                                                                                                                                                                                                                                                 |
| :------------------------------------------------ | :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--mo-sys-motion-duration-extra-long1`            | Motion            | `700ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-extra-long2`            | Motion            | `800ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-extra-long3`            | Motion            | `900ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-extra-long4`            | Motion            | `1000ms`                                                                                                                                                                                                                                                                   |
| `--mo-sys-motion-duration-long1`                  | Motion            | `450ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-long2`                  | Motion            | `500ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-long3`                  | Motion            | `550ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-long4`                  | Motion            | `600ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-medium1`                | Motion            | `250ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-medium2`                | Motion            | `300ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-medium3`                | Motion            | `350ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-medium4`                | Motion            | `400ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-short1`                 | Motion            | `50ms`                                                                                                                                                                                                                                                                     |
| `--mo-sys-motion-duration-short2`                 | Motion            | `100ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-short3`                 | Motion            | `150ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-duration-short4`                 | Motion            | `200ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-ease`                            | Morpheme's choice | Its fallback where it is read                                                                                                                                                                                                                                              |
| `--mo-sys-motion-ease-quick`                      | Morpheme's choice | Its fallback where it is read                                                                                                                                                                                                                                              |
| `--mo-sys-motion-easing-emphasized`               | Motion            | `cubic-bezier(0.2, 0, 0, 1)`                                                                                                                                                                                                                                               |
| `--mo-sys-motion-easing-emphasized-accelerate`    | Motion            | `cubic-bezier(0.3, 0, 0.8, 0.15)`                                                                                                                                                                                                                                          |
| `--mo-sys-motion-easing-emphasized-decelerate`    | Motion            | `cubic-bezier(0.05, 0.7, 0.1, 1)`                                                                                                                                                                                                                                          |
| `--mo-sys-motion-easing-standard`                 | Motion            | `cubic-bezier(0.2, 0, 0, 1)`                                                                                                                                                                                                                                               |
| `--mo-sys-motion-easing-standard-accelerate`      | Motion            | `cubic-bezier(0.3, 0, 1, 1)`                                                                                                                                                                                                                                               |
| `--mo-sys-motion-easing-standard-decelerate`      | Motion            | `cubic-bezier(0, 0, 0, 1)`                                                                                                                                                                                                                                                 |
| `--mo-sys-motion-spring-default-effects`          | Morpheme's choice | `240ms linear(0, 0.151, 0.398, 0.609, 0.759, 0.856, 0.916, 0.952, 0.973, 0.985, 0.992, 0.995, 0.998, 0.999, 1)`                                                                                                                                                            |
| `--mo-sys-motion-spring-default-effects-duration` | Morpheme's choice | `240ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-spring-default-spatial`          | Morpheme's choice | `440ms linear( 0, 0.046, 0.152, 0.287, 0.425, 0.555, 0.669, 0.764, 0.84, 0.898, 0.941, 0.971, 0.991, 1.004, 1.011, 1.014, 1.015, 1.014, 1.013, 1.011, 1.008, 1.007, 1.005, 1.003, 1.002, 1.001, 1 )`                                                                       |
| `--mo-sys-motion-spring-default-spatial-duration` | Morpheme's choice | `440ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-spring-fast-effects`             | Morpheme's choice | `150ms linear(0, 0.274, 0.609, 0.813, 0.916, 0.964, 0.985, 0.994, 0.998, 1)`                                                                                                                                                                                               |
| `--mo-sys-motion-spring-fast-effects-duration`    | Morpheme's choice | `150ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-spring-fast-spatial`             | Morpheme's choice | `360ms linear( 0, 0.088, 0.286, 0.515, 0.725, 0.889, 1.002, 1.066, 1.092, 1.092, 1.078, 1.056, 1.035, 1.017, 1.004, 0.996, 0.992, 0.991, 0.992, 0.994, 0.996, 0.998, 1 )`                                                                                                  |
| `--mo-sys-motion-spring-fast-spatial-duration`    | Morpheme's choice | `360ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-spring-slow-effects`             | Morpheme's choice | `330ms linear( 0, 0.08, 0.24, 0.408, 0.557, 0.677, 0.769, 0.837, 0.887, 0.922, 0.947, 0.964, 0.976, 0.984, 0.989, 0.993, 0.995, 0.997, 0.998, 0.999, 1 )`                                                                                                                  |
| `--mo-sys-motion-spring-slow-effects-duration`    | Morpheme's choice | `330ms`                                                                                                                                                                                                                                                                    |
| `--mo-sys-motion-spring-slow-spatial`             | Morpheme's choice | `600ms linear( 0, 0.024, 0.086, 0.171, 0.267, 0.366, 0.464, 0.556, 0.639, 0.713, 0.776, 0.831, 0.875, 0.912, 0.941, 0.964, 0.981, 0.994, 1.003, 1.009, 1.012, 1.014, 1.015, 1.015, 1.014, 1.013, 1.011, 1.01, 1.008, 1.007, 1.006, 1.005, 1.004, 1.003, 1.002, 1.001, 1 )` |
| `--mo-sys-motion-spring-slow-spatial-duration`    | Morpheme's choice | `600ms`                                                                                                                                                                                                                                                                    |

## Motion schemes

A site moves with one motion scheme. Each scheme sets the springs above, so a component never names a scheme.

| Scheme     | What moves                                       | Role                                                           |
| :--------- | :----------------------------------------------- | :------------------------------------------------------------- |
| Expressive | Overshoots a little and settles                  | Material 3's, and the one a site has until another is chosen   |
| Standard   | Glides into place                                | Material 3's, for utilitarian products                         |
| Calm       | Moves briefly, and sections are shown right away | Morpheme's choice, since Material 3 allows schemes of your own |

- **Choosing:** a writer picks the scheme under Appearance, Motion, which saves `{ "scheme": "standard" }` in `src/data/motion.json`
- **Order:** the site uses the scheme in `src/data/motion.json`. Without one, it uses the `motion` key of its theme's `theme.json`, then the base theme's, which is `expressive`
- **Fallback:** a page without the site's motion styles, and code that runs before the page sets `data-motion-scheme` on `<html>`, uses Expressive too

## Easing and duration

Components move with the springs. A transition of your own, like a screen or a sheet entering and leaving, takes an easing and a duration. Pick the pair by how the transition moves in relation to the screen:

| Transition type         | Easing                                         | Duration                           |
| :---------------------- | :--------------------------------------------- | :--------------------------------- |
| Begin and end on screen | `--mo-sys-motion-easing-emphasized`            | `--mo-sys-motion-duration-long2`   |
| Enter the screen        | `--mo-sys-motion-easing-emphasized-decelerate` | `--mo-sys-motion-duration-medium4` |
| Exit the screen         | `--mo-sys-motion-easing-emphasized-accelerate` | `--mo-sys-motion-duration-short4`  |

- **Standard set:** for small, quick transitions, use the `standard` easings with `--mo-sys-motion-duration-medium2` to begin and end on screen, `--mo-sys-motion-duration-medium1` to enter, and `--mo-sys-motion-duration-short4` to exit
- **Emphasized:** Material 3 gives it no CSS curve and names the standard curve as the fallback for the web, so `--mo-sys-motion-easing-emphasized` has the value of `--mo-sys-motion-easing-standard`
- **Size and direction:** a transition across a small area takes a short duration, one across a large area a long one, and an exit is shorter than an enter

```css
.sheet {
  transition: translate var(--mo-sys-motion-duration-medium4) var(--mo-sys-motion-easing-emphasized-decelerate);
}
```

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
