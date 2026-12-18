# Typography

The typography tokens: each style of Material 3's type scale, with its font, size, and weight in the base theme

A component reads the tokens by name, so it fits every theme:

```css
.notice {
  font-family: var(--mo-sys-typescale-body-large-font);
  font-size: var(--mo-sys-typescale-body-large-size);
  line-height: var(--mo-sys-typescale-body-large-line-height);
}
```

## Tokens

A theme changes a value in its `styles/global.css`. A token it doesn't set keeps the base theme's value below. A token marked "Morpheme's choice" is one of Morpheme's own.

| Token                                                       | Role                                                    | Base theme                     |
| :---------------------------------------------------------- | :------------------------------------------------------ | :----------------------------- |
| `--mo-sys-typescale-body-large-font`                        | Body styles › Body Large                                | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-body-large-line-height`                 | Body styles › Body Large                                | `1.5rem`                       |
| `--mo-sys-typescale-body-large-size`                        | Body styles › Body Large                                | `1rem`                         |
| `--mo-sys-typescale-body-large-tracking`                    | Body styles › Body Large                                | `0.03125rem`                   |
| `--mo-sys-typescale-body-large-weight`                      | Body styles › Body Large                                | `400`                          |
| `--mo-sys-typescale-body-medium-font`                       | Body styles › Body Medium                               | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-body-medium-line-height`                | Body styles › Body Medium                               | `1.25rem`                      |
| `--mo-sys-typescale-body-medium-size`                       | Body styles › Body Medium                               | `0.875rem`                     |
| `--mo-sys-typescale-body-medium-tracking`                   | Body styles › Body Medium                               | `0.015625rem`                  |
| `--mo-sys-typescale-body-medium-weight`                     | Body styles › Body Medium                               | `400`                          |
| `--mo-sys-typescale-body-small-font`                        | Body styles › Body Small                                | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-body-small-line-height`                 | Body styles › Body Small                                | `1rem`                         |
| `--mo-sys-typescale-body-small-size`                        | Body styles › Body Small                                | `0.75rem`                      |
| `--mo-sys-typescale-body-small-tracking`                    | Body styles › Body Small                                | `0.025rem`                     |
| `--mo-sys-typescale-body-small-weight`                      | Body styles › Body Small                                | `400`                          |
| `--mo-sys-typescale-display-large-font`                     | Display styles › Display Large                          | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-display-large-line-height`              | Display styles › Display Large                          | `4rem`                         |
| `--mo-sys-typescale-display-large-size`                     | Display styles › Display Large                          | `3.5625rem`                    |
| `--mo-sys-typescale-display-large-tracking`                 | Display styles › Display Large                          | `-0.015625rem`                 |
| `--mo-sys-typescale-display-large-weight`                   | Display styles › Display Large                          | `400`                          |
| `--mo-sys-typescale-display-medium-font`                    | Display styles › Display Medium                         | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-display-medium-line-height`             | Display styles › Display Medium                         | `3.25rem`                      |
| `--mo-sys-typescale-display-medium-size`                    | Display styles › Display Medium                         | `2.8125rem`                    |
| `--mo-sys-typescale-display-medium-tracking`                | Display styles › Display Medium                         | `0`                            |
| `--mo-sys-typescale-display-medium-weight`                  | Display styles › Display Medium                         | `400`                          |
| `--mo-sys-typescale-display-small-font`                     | Display styles › Display Small                          | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-display-small-line-height`              | Display styles › Display Small                          | `2.75rem`                      |
| `--mo-sys-typescale-display-small-size`                     | Display styles › Display Small                          | `2.25rem`                      |
| `--mo-sys-typescale-display-small-tracking`                 | Display styles › Display Small                          | `0`                            |
| `--mo-sys-typescale-display-small-weight`                   | Display styles › Display Small                          | `400`                          |
| `--mo-sys-typescale-emphasized-body-large-font`             | Emphasized Body styles › Emphasized Body Large          | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-body-large-line-height`      | Emphasized Body styles › Emphasized Body Large          | `1.5rem`                       |
| `--mo-sys-typescale-emphasized-body-large-size`             | Emphasized Body styles › Emphasized Body Large          | `1rem`                         |
| `--mo-sys-typescale-emphasized-body-large-tracking`         | Emphasized Body styles › Emphasized Body Large          | `0.03125rem`                   |
| `--mo-sys-typescale-emphasized-body-large-weight`           | Emphasized Body styles › Emphasized Body Large          | `500`                          |
| `--mo-sys-typescale-emphasized-body-medium-font`            | Emphasized Body styles › Emphasized Body Medium         | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-body-medium-line-height`     | Emphasized Body styles › Emphasized Body Medium         | `1.25rem`                      |
| `--mo-sys-typescale-emphasized-body-medium-size`            | Emphasized Body styles › Emphasized Body Medium         | `0.875rem`                     |
| `--mo-sys-typescale-emphasized-body-medium-tracking`        | Emphasized Body styles › Emphasized Body Medium         | `0.015625rem`                  |
| `--mo-sys-typescale-emphasized-body-medium-weight`          | Emphasized Body styles › Emphasized Body Medium         | `500`                          |
| `--mo-sys-typescale-emphasized-body-small-font`             | Emphasized Body styles › Emphasized Body Small          | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-body-small-line-height`      | Emphasized Body styles › Emphasized Body Small          | `1rem`                         |
| `--mo-sys-typescale-emphasized-body-small-size`             | Emphasized Body styles › Emphasized Body Small          | `0.75rem`                      |
| `--mo-sys-typescale-emphasized-body-small-tracking`         | Emphasized Body styles › Emphasized Body Small          | `0.025rem`                     |
| `--mo-sys-typescale-emphasized-body-small-weight`           | Emphasized Body styles › Emphasized Body Small          | `500`                          |
| `--mo-sys-typescale-emphasized-display-large-font`          | Emphasized Display styles › Emphasized Display Large    | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-display-large-line-height`   | Emphasized Display styles › Emphasized Display Large    | `4rem`                         |
| `--mo-sys-typescale-emphasized-display-large-size`          | Emphasized Display styles › Emphasized Display Large    | `3.5625rem`                    |
| `--mo-sys-typescale-emphasized-display-large-tracking`      | Emphasized Display styles › Emphasized Display Large    | `-0.015625rem`                 |
| `--mo-sys-typescale-emphasized-display-large-weight`        | Emphasized Display styles › Emphasized Display Large    | `500`                          |
| `--mo-sys-typescale-emphasized-display-medium-font`         | Emphasized Display styles › Emphasized Display Medium   | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-display-medium-line-height`  | Emphasized Display styles › Emphasized Display Medium   | `3.25rem`                      |
| `--mo-sys-typescale-emphasized-display-medium-size`         | Emphasized Display styles › Emphasized Display Medium   | `2.8125rem`                    |
| `--mo-sys-typescale-emphasized-display-medium-tracking`     | Emphasized Display styles › Emphasized Display Medium   | `0`                            |
| `--mo-sys-typescale-emphasized-display-medium-weight`       | Emphasized Display styles › Emphasized Display Medium   | `500`                          |
| `--mo-sys-typescale-emphasized-display-small-font`          | Emphasized Display styles › Emphasized Display Small    | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-display-small-line-height`   | Emphasized Display styles › Emphasized Display Small    | `2.75rem`                      |
| `--mo-sys-typescale-emphasized-display-small-size`          | Emphasized Display styles › Emphasized Display Small    | `2.25rem`                      |
| `--mo-sys-typescale-emphasized-display-small-tracking`      | Emphasized Display styles › Emphasized Display Small    | `0`                            |
| `--mo-sys-typescale-emphasized-display-small-weight`        | Emphasized Display styles › Emphasized Display Small    | `500`                          |
| `--mo-sys-typescale-emphasized-headline-large-font`         | Emphasized Headline styles › Emphasized Headline Large  | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-headline-large-line-height`  | Emphasized Headline styles › Emphasized Headline Large  | `2.5rem`                       |
| `--mo-sys-typescale-emphasized-headline-large-size`         | Emphasized Headline styles › Emphasized Headline Large  | `2rem`                         |
| `--mo-sys-typescale-emphasized-headline-large-tracking`     | Emphasized Headline styles › Emphasized Headline Large  | `0`                            |
| `--mo-sys-typescale-emphasized-headline-large-weight`       | Emphasized Headline styles › Emphasized Headline Large  | `500`                          |
| `--mo-sys-typescale-emphasized-headline-medium-font`        | Emphasized Headline styles › Emphasized Headline Medium | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-headline-medium-line-height` | Emphasized Headline styles › Emphasized Headline Medium | `2.25rem`                      |
| `--mo-sys-typescale-emphasized-headline-medium-size`        | Emphasized Headline styles › Emphasized Headline Medium | `1.75rem`                      |
| `--mo-sys-typescale-emphasized-headline-medium-tracking`    | Emphasized Headline styles › Emphasized Headline Medium | `0`                            |
| `--mo-sys-typescale-emphasized-headline-medium-weight`      | Emphasized Headline styles › Emphasized Headline Medium | `500`                          |
| `--mo-sys-typescale-emphasized-headline-small-font`         | Emphasized Headline styles › Emphasized Headline Small  | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-headline-small-line-height`  | Emphasized Headline styles › Emphasized Headline Small  | `2rem`                         |
| `--mo-sys-typescale-emphasized-headline-small-size`         | Emphasized Headline styles › Emphasized Headline Small  | `1.5rem`                       |
| `--mo-sys-typescale-emphasized-headline-small-tracking`     | Emphasized Headline styles › Emphasized Headline Small  | `0`                            |
| `--mo-sys-typescale-emphasized-headline-small-weight`       | Emphasized Headline styles › Emphasized Headline Small  | `500`                          |
| `--mo-sys-typescale-emphasized-label-large-font`            | Emphasized Label styles › Emphasized Label Large        | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-label-large-line-height`     | Emphasized Label styles › Emphasized Label Large        | `1.25rem`                      |
| `--mo-sys-typescale-emphasized-label-large-size`            | Emphasized Label styles › Emphasized Label Large        | `0.875rem`                     |
| `--mo-sys-typescale-emphasized-label-large-tracking`        | Emphasized Label styles › Emphasized Label Large        | `0.00625rem`                   |
| `--mo-sys-typescale-emphasized-label-large-weight`          | Emphasized Label styles › Emphasized Label Large        | `700`                          |
| `--mo-sys-typescale-emphasized-label-medium-font`           | Emphasized Label styles › Emphasized Label Medium       | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-label-medium-line-height`    | Emphasized Label styles › Emphasized Label Medium       | `1rem`                         |
| `--mo-sys-typescale-emphasized-label-medium-size`           | Emphasized Label styles › Emphasized Label Medium       | `0.75rem`                      |
| `--mo-sys-typescale-emphasized-label-medium-tracking`       | Emphasized Label styles › Emphasized Label Medium       | `0.03125rem`                   |
| `--mo-sys-typescale-emphasized-label-medium-weight`         | Emphasized Label styles › Emphasized Label Medium       | `700`                          |
| `--mo-sys-typescale-emphasized-label-small-font`            | Emphasized Label styles › Emphasized Label Small        | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-label-small-line-height`     | Emphasized Label styles › Emphasized Label Small        | `1rem`                         |
| `--mo-sys-typescale-emphasized-label-small-size`            | Emphasized Label styles › Emphasized Label Small        | `0.6875rem`                    |
| `--mo-sys-typescale-emphasized-label-small-tracking`        | Emphasized Label styles › Emphasized Label Small        | `0.03125rem`                   |
| `--mo-sys-typescale-emphasized-label-small-weight`          | Emphasized Label styles › Emphasized Label Small        | `700`                          |
| `--mo-sys-typescale-emphasized-title-large-font`            | Emphasized Title styles › Emphasized Title Large        | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-emphasized-title-large-line-height`     | Emphasized Title styles › Emphasized Title Large        | `1.75rem`                      |
| `--mo-sys-typescale-emphasized-title-large-size`            | Emphasized Title styles › Emphasized Title Large        | `1.375rem`                     |
| `--mo-sys-typescale-emphasized-title-large-tracking`        | Emphasized Title styles › Emphasized Title Large        | `0`                            |
| `--mo-sys-typescale-emphasized-title-large-weight`          | Emphasized Title styles › Emphasized Title Large        | `500`                          |
| `--mo-sys-typescale-emphasized-title-medium-font`           | Emphasized Title styles › Emphasized Title Medium       | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-title-medium-line-height`    | Emphasized Title styles › Emphasized Title Medium       | `1.5rem`                       |
| `--mo-sys-typescale-emphasized-title-medium-size`           | Emphasized Title styles › Emphasized Title Medium       | `1rem`                         |
| `--mo-sys-typescale-emphasized-title-medium-tracking`       | Emphasized Title styles › Emphasized Title Medium       | `0.009375rem`                  |
| `--mo-sys-typescale-emphasized-title-medium-weight`         | Emphasized Title styles › Emphasized Title Medium       | `700`                          |
| `--mo-sys-typescale-emphasized-title-small-font`            | Emphasized Title styles › Emphasized Title Small        | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-emphasized-title-small-line-height`     | Emphasized Title styles › Emphasized Title Small        | `1.25rem`                      |
| `--mo-sys-typescale-emphasized-title-small-size`            | Emphasized Title styles › Emphasized Title Small        | `0.875rem`                     |
| `--mo-sys-typescale-emphasized-title-small-tracking`        | Emphasized Title styles › Emphasized Title Small        | `0.00625rem`                   |
| `--mo-sys-typescale-emphasized-title-small-weight`          | Emphasized Title styles › Emphasized Title Small        | `700`                          |
| `--mo-sys-typescale-headline-large-font`                    | Headline styles › Headline Large                        | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-headline-large-line-height`             | Headline styles › Headline Large                        | `2.5rem`                       |
| `--mo-sys-typescale-headline-large-size`                    | Headline styles › Headline Large                        | `2rem`                         |
| `--mo-sys-typescale-headline-large-tracking`                | Headline styles › Headline Large                        | `0`                            |
| `--mo-sys-typescale-headline-large-weight`                  | Headline styles › Headline Large                        | `400`                          |
| `--mo-sys-typescale-headline-medium-font`                   | Headline styles › Headline Medium                       | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-headline-medium-line-height`            | Headline styles › Headline Medium                       | `2.25rem`                      |
| `--mo-sys-typescale-headline-medium-size`                   | Headline styles › Headline Medium                       | `1.75rem`                      |
| `--mo-sys-typescale-headline-medium-tracking`               | Headline styles › Headline Medium                       | `0`                            |
| `--mo-sys-typescale-headline-medium-weight`                 | Headline styles › Headline Medium                       | `400`                          |
| `--mo-sys-typescale-headline-small-font`                    | Headline styles › Headline Small                        | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-headline-small-line-height`             | Headline styles › Headline Small                        | `2rem`                         |
| `--mo-sys-typescale-headline-small-size`                    | Headline styles › Headline Small                        | `1.5rem`                       |
| `--mo-sys-typescale-headline-small-tracking`                | Headline styles › Headline Small                        | `0`                            |
| `--mo-sys-typescale-headline-small-weight`                  | Headline styles › Headline Small                        | `400`                          |
| `--mo-sys-typescale-label-large-font`                       | Label styles › Label Large                              | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-label-large-line-height`                | Label styles › Label Large                              | `1.25rem`                      |
| `--mo-sys-typescale-label-large-size`                       | Label styles › Label Large                              | `0.875rem`                     |
| `--mo-sys-typescale-label-large-tracking`                   | Label styles › Label Large                              | `0.00625rem`                   |
| `--mo-sys-typescale-label-large-weight`                     | Label styles › Label Large                              | `500`                          |
| `--mo-sys-typescale-label-medium-font`                      | Label styles › Label Medium                             | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-label-medium-line-height`               | Label styles › Label Medium                             | `1rem`                         |
| `--mo-sys-typescale-label-medium-size`                      | Label styles › Label Medium                             | `0.75rem`                      |
| `--mo-sys-typescale-label-medium-tracking`                  | Label styles › Label Medium                             | `0.03125rem`                   |
| `--mo-sys-typescale-label-medium-weight`                    | Label styles › Label Medium                             | `500`                          |
| `--mo-sys-typescale-label-small-font`                       | Label styles › Label Small                              | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-label-small-line-height`                | Label styles › Label Small                              | `1rem`                         |
| `--mo-sys-typescale-label-small-size`                       | Label styles › Label Small                              | `0.6875rem`                    |
| `--mo-sys-typescale-label-small-tracking`                   | Label styles › Label Small                              | `0.03125rem`                   |
| `--mo-sys-typescale-label-small-weight`                     | Label styles › Label Small                              | `500`                          |
| `--mo-sys-typescale-title-large-font`                       | Title styles › Title Large                              | `var(--mo-ref-typeface-brand)` |
| `--mo-sys-typescale-title-large-line-height`                | Title styles › Title Large                              | `1.75rem`                      |
| `--mo-sys-typescale-title-large-size`                       | Title styles › Title Large                              | `1.375rem`                     |
| `--mo-sys-typescale-title-large-tracking`                   | Title styles › Title Large                              | `0`                            |
| `--mo-sys-typescale-title-large-weight`                     | Title styles › Title Large                              | `400`                          |
| `--mo-sys-typescale-title-medium-font`                      | Title styles › Title Medium                             | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-title-medium-line-height`               | Title styles › Title Medium                             | `1.5rem`                       |
| `--mo-sys-typescale-title-medium-size`                      | Title styles › Title Medium                             | `1rem`                         |
| `--mo-sys-typescale-title-medium-tracking`                  | Title styles › Title Medium                             | `0.009375rem`                  |
| `--mo-sys-typescale-title-medium-weight`                    | Title styles › Title Medium                             | `500`                          |
| `--mo-sys-typescale-title-small-font`                       | Title styles › Title Small                              | `var(--mo-ref-typeface-plain)` |
| `--mo-sys-typescale-title-small-line-height`                | Title styles › Title Small                              | `1.25rem`                      |
| `--mo-sys-typescale-title-small-size`                       | Title styles › Title Small                              | `0.875rem`                     |
| `--mo-sys-typescale-title-small-tracking`                   | Title styles › Title Small                              | `0.00625rem`                   |
| `--mo-sys-typescale-title-small-weight`                     | Title styles › Title Small                              | `500`                          |

## Line breaks

Display, headline, and title styles use `text-wrap: balance`, so a heading that wraps gets lines of nearly equal length. Body styles use `text-wrap: pretty`, so a paragraph does not end on a single word alone. Label styles keep the browser's default wrapping. A browser that does not support a value wraps the text as usual.

## Read more

- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Themes](../develop/themes.md), for how a theme changes a token
- [Typography](https://m3.material.io/styles/typography/overview) in Material 3, for how to use the style

## What's missing

None.

## Open questions

None.

<!-- Generated by scripts/gen-styles-pages.mjs from the theme's token files. Don't edit: run npm run gen:styles-pages. -->
