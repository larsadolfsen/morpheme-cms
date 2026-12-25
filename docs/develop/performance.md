# Performance

Every page Morpheme builds shows its first image first, loads the rest later, and keeps scripts and fonts out of the way of the first paint

The first image of a page and a later one, as the site writes them:

```html
<img src="/media/harbor-1200.webp" srcset="/media/harbor-600.webp 600w, /media/harbor-1200.webp 1200w"
     sizes="(min-width: 75rem) 50vw, 100vw" width="1200" height="800" alt="The harbor at dawn"
     fetchpriority="high" decoding="async">
<img src="/media/market-600.webp" width="600" height="400" alt="The market square"
     loading="lazy" decoding="async">
```

## Largest content

- **First image:** the image that is likely the largest on the first screen has `fetchpriority="high"` and no `loading="lazy"`. Only one image on a page gets it
- **Every other image:** `loading="lazy"` and `decoding="async"`, with `width`, `height`, and `srcset` from the image's record, so nothing jumps. See [Media](media.md#every-image-is-an-imageobject)
- **Video and audio:** `preload="none"` and a poster. A video from another service shows its thumbnail and loads the player on press. See [Embeds](media.md#embeds)
- **Decorative images:** CSS images below the first screen are loaded when they come near, not with the first styles

## Fonts

- **Preload:** the one or two fonts of the first screen are preloaded, as `font/woff2` with `crossorigin`, and have a hashed name that is kept for a year
- **No jump:** `font-display: swap`, and the fallback font is adjusted with `size-adjust`, `ascent-override`, and `descent-override` so the text keeps its size and lines when the font arrives
- **Few files:** a theme uses at most two families, and variable fonts instead of one file for each weight

## Styles

Morpheme's build writes the styles of each page's first screen into the page, so the first paint waits for no file.

- **Only what applies:** a style is written in only when it matches something in the first screen of that page. A page without a card carries no card styles
- **Nothing that waits for the visitor:** hover, focus, and pressed styles are in the stylesheet, not in the page
- **The rest, once:** one stylesheet holds all the styles. It loads after the first screen shows, has a hashed name, and is kept for a year, so the next page doesn't download it again
- **Drawn from the database:** a page that isn't built gets the same styles, made when it's drawn and kept with the page until the kept copy is cleared
- **Drawn by a script:** a page with a `client:only` component keeps its stylesheet link, because the build can't know what that component needs
- **The fold is an estimate:** the build doesn't know the visitor's screen, so it guesses where the first screen ends, on the generous side

## Scripts

- **Never blocking:** a script is a module or has `defer`, and none stops the first paint
- **Small by default:** a page that has no block needing JavaScript, like a card, loads none
- **Third parties:** an app's script loads after the first paint, or on the visitor's action, and with `fetchpriority="low"` for background requests
- **Long tasks:** work over 50 milliseconds yields with `scheduler.yield()`, and over 250 milliseconds moves to a Web Worker, so a press answers at once

## Rendering

- **Below the first screen:** sections use `content-visibility: auto` with a `contain-intrinsic-size`, so the browser skips them until they come near
- **Stable layout:** every box that loads late, like an embed or an image, has its size before it loads
- **Motion:** only `transform` and `opacity` animate, and all motion stops under `prefers-reduced-motion`. See [Motion](../styles/motion.md)

## Caching and the next page

- **Kept a year:** files from the build have a hash in their name and `Cache-Control: public, max-age=31536000, immutable`
- **Pages:** HTML is revalidated, so with `pages: 'cached'` a published change shows within seconds. See [Cached or HTML](../gateway/deploy.md#cached-or-html)
- **Next page:** the site prefetches a link on hover or touch with Speculation Rules, and prerenders only the page it's most likely to open, never one with a form that sends data

## Read more

- [Media](media.md), for image records, sizes, and embeds
- [Security](security.md), for the policy that decides which scripts run
- [Motion](../styles/motion.md), for the springs and the reduced-motion rule
- [Web performance](https://web.dev/learn/performance) and [Core Web Vitals](https://web.dev/vitals/) on the web

## What's missing

- A check in `morpheme check` that fails a page above the budget for Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift

## Open questions

None.
