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

| Token                                                       | Role                                                    | Base theme                                        |
| :---------------------------------------------------------- | :------------------------------------------------------ | :------------------------------------------------ |
| `--mo-sys-typescale-body-large-crsv`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-fill`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-font`                        | Body styles › Body Large                                | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-body-large-grad`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-hexp`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-line-height`                 | Body styles › Body Large                                | `1.5rem`                                          |
| `--mo-sys-typescale-body-large-opsz`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-rond`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-size`                        | Body styles › Body Large                                | `1rem`                                            |
| `--mo-sys-typescale-body-large-slnt`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-tracking`                    | Body styles › Body Large                                | `0.03125rem`                                      |
| `--mo-sys-typescale-body-large-wdth`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-large-weight`                      | Body styles › Body Large                                | `400`                                             |
| `--mo-sys-typescale-body-large-wght`                        | Body styles › Body Large                                | Missing                                           |
| `--mo-sys-typescale-body-medium-crsv`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-fill`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-font`                       | Body styles › Body Medium                               | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-body-medium-grad`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-hexp`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-line-height`                | Body styles › Body Medium                               | `1.25rem`                                         |
| `--mo-sys-typescale-body-medium-opsz`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-rond`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-size`                       | Body styles › Body Medium                               | `0.875rem`                                        |
| `--mo-sys-typescale-body-medium-slnt`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-tracking`                   | Body styles › Body Medium                               | `0.015625rem`                                     |
| `--mo-sys-typescale-body-medium-wdth`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-medium-weight`                     | Body styles › Body Medium                               | `400`                                             |
| `--mo-sys-typescale-body-medium-wght`                       | Body styles › Body Medium                               | Missing                                           |
| `--mo-sys-typescale-body-small-crsv`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-fill`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-font`                        | Body styles › Body Small                                | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-body-small-grad`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-hexp`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-line-height`                 | Body styles › Body Small                                | `1rem`                                            |
| `--mo-sys-typescale-body-small-opsz`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-rond`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-size`                        | Body styles › Body Small                                | `0.75rem`                                         |
| `--mo-sys-typescale-body-small-slnt`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-tracking`                    | Body styles › Body Small                                | `0.025rem`                                        |
| `--mo-sys-typescale-body-small-wdth`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-body-small-weight`                      | Body styles › Body Small                                | `400`                                             |
| `--mo-sys-typescale-body-small-wght`                        | Body styles › Body Small                                | Missing                                           |
| `--mo-sys-typescale-display-large-crsv`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-fill`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-font`                     | Display styles › Display Large                          | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-display-large-grad`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-hexp`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-line-height`              | Display styles › Display Large                          | `4rem`                                            |
| `--mo-sys-typescale-display-large-opsz`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-rond`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-size`                     | Display styles › Display Large                          | `3.5625rem`                                       |
| `--mo-sys-typescale-display-large-slnt`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-tracking`                 | Display styles › Display Large                          | `-0.015625rem`                                    |
| `--mo-sys-typescale-display-large-wdth`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-large-weight`                   | Display styles › Display Large                          | `400`                                             |
| `--mo-sys-typescale-display-large-wght`                     | Display styles › Display Large                          | Missing                                           |
| `--mo-sys-typescale-display-medium-crsv`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-fill`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-font`                    | Display styles › Display Medium                         | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-display-medium-grad`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-hexp`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-line-height`             | Display styles › Display Medium                         | `3.25rem`                                         |
| `--mo-sys-typescale-display-medium-opsz`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-rond`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-size`                    | Display styles › Display Medium                         | `2.8125rem`                                       |
| `--mo-sys-typescale-display-medium-slnt`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-tracking`                | Display styles › Display Medium                         | `0`                                               |
| `--mo-sys-typescale-display-medium-wdth`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-medium-weight`                  | Display styles › Display Medium                         | `400`                                             |
| `--mo-sys-typescale-display-medium-wght`                    | Display styles › Display Medium                         | Missing                                           |
| `--mo-sys-typescale-display-small-crsv`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-fill`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-font`                     | Display styles › Display Small                          | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-display-small-grad`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-hexp`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-line-height`              | Display styles › Display Small                          | `2.75rem`                                         |
| `--mo-sys-typescale-display-small-opsz`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-rond`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-size`                     | Display styles › Display Small                          | `2.25rem`                                         |
| `--mo-sys-typescale-display-small-slnt`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-tracking`                 | Display styles › Display Small                          | `0`                                               |
| `--mo-sys-typescale-display-small-wdth`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-display-small-weight`                   | Display styles › Display Small                          | `400`                                             |
| `--mo-sys-typescale-display-small-wght`                     | Display styles › Display Small                          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-crsv`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-fill`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-font`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-grad`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-hexp`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-line-height`      | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-opsz`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-rond`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-size`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-slnt`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-tracking`         | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-wdth`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-weight`           | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-large-wght`             | Emphasized Body styles › Emphasized Body Large          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-crsv`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-fill`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-font`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-grad`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-hexp`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-line-height`     | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-opsz`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-rond`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-size`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-slnt`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-tracking`        | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-wdth`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-weight`          | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-medium-wght`            | Emphasized Body styles › Emphasized Body Medium         | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-crsv`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-fill`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-font`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-grad`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-hexp`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-line-height`      | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-opsz`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-rond`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-size`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-slnt`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-tracking`         | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-wdth`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-weight`           | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-body-small-wght`             | Emphasized Body styles › Emphasized Body Small          | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-crsv`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-fill`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-font`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-grad`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-hexp`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-line-height`   | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-opsz`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-rond`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-size`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-slnt`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-tracking`      | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-wdth`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-weight`        | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-large-wght`          | Emphasized Display styles › Emphasized Display Large    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-crsv`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-fill`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-font`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-grad`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-hexp`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-line-height`  | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-opsz`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-rond`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-size`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-slnt`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-tracking`     | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-wdth`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-weight`       | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-medium-wght`         | Emphasized Display styles › Emphasized Display Medium   | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-crsv`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-fill`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-font`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-grad`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-hexp`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-line-height`   | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-opsz`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-rond`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-size`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-slnt`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-tracking`      | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-wdth`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-weight`        | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-display-small-wght`          | Emphasized Display styles › Emphasized Display Small    | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-crsv`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-fill`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-font`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-grad`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-hexp`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-line-height`  | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-opsz`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-rond`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-size`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-slnt`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-tracking`     | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-wdth`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-weight`       | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-large-wght`         | Emphasized Headline styles › Emphasized Headline Large  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-crsv`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-fill`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-font`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-grad`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-hexp`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-line-height` | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-opsz`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-rond`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-size`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-slnt`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-tracking`    | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-wdth`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-weight`      | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-medium-wght`        | Emphasized Headline styles › Emphasized Headline Medium | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-crsv`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-fill`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-font`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-grad`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-hexp`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-line-height`  | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-opsz`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-rond`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-size`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-slnt`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-tracking`     | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-wdth`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-weight`       | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-headline-small-wght`         | Emphasized Headline styles › Emphasized Headline Small  | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-crsv`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-fill`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-font`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-grad`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-hexp`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-line-height`     | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-opsz`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-rond`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-size`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-slnt`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-tracking`        | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-wdth`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-weight`          | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-large-wght`            | Emphasized Label styles › Emphasized Label Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-crsv`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-fill`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-font`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-grad`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-hexp`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-line-height`    | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-opsz`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-rond`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-size`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-slnt`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-tracking`       | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-wdth`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-weight`         | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-medium-wght`           | Emphasized Label styles › Emphasized Label Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-crsv`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-fill`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-font`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-grad`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-hexp`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-line-height`     | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-opsz`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-rond`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-size`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-slnt`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-tracking`        | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-wdth`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-weight`          | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-label-small-wght`            | Emphasized Label styles › Emphasized Label Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-crsv`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-fill`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-font`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-grad`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-hexp`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-line-height`     | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-opsz`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-rond`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-size`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-slnt`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-tracking`        | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-wdth`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-weight`          | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-large-wght`            | Emphasized Title styles › Emphasized Title Large        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-crsv`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-fill`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-font`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-grad`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-hexp`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-line-height`    | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-opsz`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-rond`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-size`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-slnt`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-tracking`       | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-wdth`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-weight`         | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-medium-wght`           | Emphasized Title styles › Emphasized Title Medium       | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-crsv`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-fill`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-font`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-grad`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-hexp`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-line-height`     | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-opsz`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-rond`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-size`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-slnt`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-tracking`        | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-wdth`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-weight`          | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-emphasized-title-small-wght`            | Emphasized Title styles › Emphasized Title Small        | Missing                                           |
| `--mo-sys-typescale-headline-large-crsv`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-fill`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-font`                    | Headline styles › Headline Large                        | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-headline-large-grad`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-hexp`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-line-height`             | Headline styles › Headline Large                        | `2.5rem`                                          |
| `--mo-sys-typescale-headline-large-opsz`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-rond`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-size`                    | Headline styles › Headline Large                        | `2rem`                                            |
| `--mo-sys-typescale-headline-large-slnt`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-tracking`                | Headline styles › Headline Large                        | `0`                                               |
| `--mo-sys-typescale-headline-large-wdth`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-large-weight`                  | Headline styles › Headline Large                        | `400`                                             |
| `--mo-sys-typescale-headline-large-wght`                    | Headline styles › Headline Large                        | Missing                                           |
| `--mo-sys-typescale-headline-medium-crsv`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-fill`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-font`                   | Headline styles › Headline Medium                       | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-headline-medium-grad`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-hexp`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-line-height`            | Headline styles › Headline Medium                       | `2.25rem`                                         |
| `--mo-sys-typescale-headline-medium-opsz`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-rond`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-size`                   | Headline styles › Headline Medium                       | `1.75rem`                                         |
| `--mo-sys-typescale-headline-medium-slnt`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-tracking`               | Headline styles › Headline Medium                       | `0`                                               |
| `--mo-sys-typescale-headline-medium-wdth`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-medium-weight`                 | Headline styles › Headline Medium                       | `400`                                             |
| `--mo-sys-typescale-headline-medium-wght`                   | Headline styles › Headline Medium                       | Missing                                           |
| `--mo-sys-typescale-headline-small-crsv`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-fill`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-font`                    | Headline styles › Headline Small                        | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-headline-small-grad`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-hexp`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-line-height`             | Headline styles › Headline Small                        | `2rem`                                            |
| `--mo-sys-typescale-headline-small-opsz`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-rond`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-size`                    | Headline styles › Headline Small                        | `1.5rem`                                          |
| `--mo-sys-typescale-headline-small-slnt`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-tracking`                | Headline styles › Headline Small                        | `0`                                               |
| `--mo-sys-typescale-headline-small-wdth`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-headline-small-weight`                  | Headline styles › Headline Small                        | `400`                                             |
| `--mo-sys-typescale-headline-small-wght`                    | Headline styles › Headline Small                        | Missing                                           |
| `--mo-sys-typescale-label-large-crsv`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-fill`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-font`                       | Label styles › Label Large                              | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-label-large-grad`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-hexp`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-line-height`                | Label styles › Label Large                              | `1.25rem`                                         |
| `--mo-sys-typescale-label-large-opsz`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-prominent-weight`           | Morpheme's choice                                       | `700`                                             |
| `--mo-sys-typescale-label-large-rond`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-size`                       | Label styles › Label Large                              | `0.875rem`                                        |
| `--mo-sys-typescale-label-large-slnt`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-tracking`                   | Label styles › Label Large                              | `0.00625rem`                                      |
| `--mo-sys-typescale-label-large-wdth`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-weight`                     | Label styles › Label Large                              | `500`                                             |
| `--mo-sys-typescale-label-large-weight-prominent`           | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-large-wght`                       | Label styles › Label Large                              | Missing                                           |
| `--mo-sys-typescale-label-medium-crsv`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-fill`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-font`                      | Label styles › Label Medium                             | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-label-medium-grad`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-hexp`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-line-height`               | Label styles › Label Medium                             | `1rem`                                            |
| `--mo-sys-typescale-label-medium-opsz`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-prominent-weight`          | Morpheme's choice                                       | `700`                                             |
| `--mo-sys-typescale-label-medium-rond`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-size`                      | Label styles › Label Medium                             | `0.75rem`                                         |
| `--mo-sys-typescale-label-medium-slnt`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-text-transform`            | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-tracking`                  | Label styles › Label Medium                             | `0.03125rem`                                      |
| `--mo-sys-typescale-label-medium-wdth`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-weight`                    | Label styles › Label Medium                             | `500`                                             |
| `--mo-sys-typescale-label-medium-weight-prominent`          | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-medium-wght`                      | Label styles › Label Medium                             | Missing                                           |
| `--mo-sys-typescale-label-small-crsv`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-fill`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-font`                       | Label styles › Label Small                              | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-label-small-grad`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-hexp`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-line-height`                | Label styles › Label Small                              | `1rem`                                            |
| `--mo-sys-typescale-label-small-opsz`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-prominent-weight`           | Morpheme's choice                                       | `700`                                             |
| `--mo-sys-typescale-label-small-rond`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-size`                       | Label styles › Label Small                              | `0.6875rem`                                       |
| `--mo-sys-typescale-label-small-slnt`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-tracking`                   | Label styles › Label Small                              | `0.03125rem`                                      |
| `--mo-sys-typescale-label-small-wdth`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-label-small-weight`                     | Label styles › Label Small                              | `500`                                             |
| `--mo-sys-typescale-label-small-wght`                       | Label styles › Label Small                              | Missing                                           |
| `--mo-sys-typescale-lead-line-height`                       | Morpheme's choice                                       | `var(--mo-sys-typescale-title-large-line-height)` |
| `--mo-sys-typescale-lead-size`                              | Morpheme's choice                                       | `var(--mo-sys-typescale-title-large-size)`        |
| `--mo-sys-typescale-lead-tracking`                          | Morpheme's choice                                       | `var(--mo-sys-typescale-title-large-tracking)`    |
| `--mo-sys-typescale-lead-weight`                            | Morpheme's choice                                       | `var(--mo-sys-typescale-title-large-weight)`      |
| `--mo-sys-typescale-title-large-crsv`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-fill`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-font`                       | Title styles › Title Large                              | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-title-large-grad`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-hexp`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-line-height`                | Title styles › Title Large                              | `1.75rem`                                         |
| `--mo-sys-typescale-title-large-opsz`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-rond`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-size`                       | Title styles › Title Large                              | `1.375rem`                                        |
| `--mo-sys-typescale-title-large-slnt`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-tracking`                   | Title styles › Title Large                              | `0`                                               |
| `--mo-sys-typescale-title-large-wdth`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-large-weight`                     | Title styles › Title Large                              | `400`                                             |
| `--mo-sys-typescale-title-large-wght`                       | Title styles › Title Large                              | Missing                                           |
| `--mo-sys-typescale-title-medium-crsv`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-fill`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-font`                      | Title styles › Title Medium                             | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-title-medium-grad`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-hexp`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-line-height`               | Title styles › Title Medium                             | `1.5rem`                                          |
| `--mo-sys-typescale-title-medium-opsz`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-rond`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-size`                      | Title styles › Title Medium                             | `1rem`                                            |
| `--mo-sys-typescale-title-medium-slnt`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-tracking`                  | Title styles › Title Medium                             | `0.009375rem`                                     |
| `--mo-sys-typescale-title-medium-wdth`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-medium-weight`                    | Title styles › Title Medium                             | `500`                                             |
| `--mo-sys-typescale-title-medium-wght`                      | Title styles › Title Medium                             | Missing                                           |
| `--mo-sys-typescale-title-small-crsv`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-fill`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-font`                       | Title styles › Title Small                              | `var(--mo-ref-typeface-plain)`                    |
| `--mo-sys-typescale-title-small-grad`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-hexp`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-line-height`                | Title styles › Title Small                              | `1.25rem`                                         |
| `--mo-sys-typescale-title-small-opsz`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-rond`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-size`                       | Title styles › Title Small                              | `0.875rem`                                        |
| `--mo-sys-typescale-title-small-slnt`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-tracking`                   | Title styles › Title Small                              | `0.00625rem`                                      |
| `--mo-sys-typescale-title-small-wdth`                       | Title styles › Title Small                              | Missing                                           |
| `--mo-sys-typescale-title-small-weight`                     | Title styles › Title Small                              | `500`                                             |
| `--mo-sys-typescale-title-small-wght`                       | Title styles › Title Small                              | Missing                                           |

## Read more

- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Themes](../develop/themes.md), for how a theme changes a token
- [Typography](https://m3.material.io/styles/typography/overview) in Material 3, for how to use the style

## What's missing

- A value in the base theme for the 348 tokens marked Missing. The base theme gives every token a value.

## Open questions

None.

<!-- Generated by scripts/gen-styles-pages.mjs from the theme's token files. Don't edit: run npm run gen:styles-pages. -->
