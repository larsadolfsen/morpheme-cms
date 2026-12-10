# Typography

The type scale, its classes, the two typefaces and how fonts load.

## Overview

- Material 3 has five roles (display, headline, title, body, label), each in large, medium and small: 15 baseline styles and 15 emphasized styles. Components use the baseline styles [M3: styles/typography/overview, styles/typography/type-scale-tokens].
- Two typefaces: brand and plain. Brand carries display, headline and title large; plain carries the rest [M3: styles/typography/fonts].
- Every font a site shows is copied into the site's build and served from the site's own address, never from Google Fonts or another font server (owner, 9 Dec 2026: "Fonts should always be self-hosted").

## Specs

- **Classes.** Fifteen plain classes in `theme/styles/type.css`, in `@layer utilities`: `mo-type-display-large` … `mo-type-label-small`. A class sets size, line height, weight, tracking and the typeface from the role's tokens.
- **Scale tokens.** `--mo-sys-typescale-<role>-size`, `-line-height`, `-weight`, `-tracking` and `-font` (for example `--mo-sys-typescale-body-large-size: 1rem`), in `theme/styles/tokens/ui/ref.css`. Sizes and line heights are in `rem`.
- **Emphasized.** `--mo-sys-typescale-emphasized-<role>-<size>-<font|weight|size|line-height|tracking>`. No class and no component reads them by default.
- **Typefaces.** `--mo-ref-typeface-brand` (display large, medium, small; headline large, medium, small; title large) and `--mo-ref-typeface-plain` (the other eight). Declared in `theme/styles/tokens/base/ref.css`, set again by the theme in its own `tokens/<theme>/ref.css`.
- **Fallbacks.** `--mo-ref-typeface-fallback-sans-serif` (`Arial, sans-serif`) and `--mo-ref-typeface-fallback-serif` (`"Times New Roman", serif`). They are the CMS's own tokens (`docs/material-deviations.md`).
- **Prose.** Text lists and headings in written content follow `mo-prose` (`theme/styles/prose.css`).
- Font-family tokens are not registered with `@property`.

## Guidelines

1. **Use the classes, never a size.** A part takes a type role through its `mo-type-*` class or reads the role's `--mo-sys-typescale-*` tokens, never a `font-size` of its own [M3: styles/typography/applying-type].
2. **A theme sets fonts only through the two typeface tokens.** It never sets a `--mo-sys-typescale-*-font` or a `font-family` of its own (skill `theme`, *Fonts*).
3. **Self-hosted.** A theme or a site brings its font files into the build; nothing loads a font from another origin. `check:demo` fails a page that requests a font from another origin (owner, 9 Dec 2026).
4. **Every typeface ends in a fallback token.** A typeface is the theme's or the selected font, followed by one of the two fallback tokens. The browser shows the fallback while the web font loads, so the text does not jump [MWG: visually-stable-font-fallbacks].
5. **`font-size-adjust` per typeface.** The elements that set typefaces carry `font-size-adjust`: `from-font` where Chromium, Firefox and WebKit apply it while the web font loads, otherwise the value the build reads from each self-hosted font's file. It matches heights, not widths [MWG: visually-stable-font-fallbacks].
6. **The build stops on a font it cannot read** and on a font without a fallback token, with a message that names the font [MWG: visually-stable-font-fallbacks].
7. **Preload only what the page shows.** A page preloads a font file only when its first screen uses that file, with `crossorigin`, and preloads no font it does not show. At most two or three essential fonts are preloaded; others use `fetchpriority="low"` [MWG: optimize-preload-priority; the Architect's brief for this manual, 9 Dec 2026].
8. **Sizes and line heights are in `rem`**, so the operating system's text scale applies [MWG: respect-os-text-scale].

## Accessibility

No rule until the base theme (CLAUDE.md).

Checked: 9 Dec 2026 · M3: styles/typography/overview, styles/typography/fonts, styles/typography/type-scale-tokens, styles/typography/applying-type · MWG: typography, visually-stable-font-fallbacks, optimize-preload-priority, respect-os-text-scale · Every site: a site's text uses the 15 classes and two typeface tokens of its theme; its own font files are served from the site; a theme or app never loads a font from another address.
