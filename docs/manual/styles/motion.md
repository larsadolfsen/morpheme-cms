# Motion

How everything on a site and in the editor moves: springs from one motion scheme, and nothing else.

## Overview

- Material 3's motion system is physics based: springs, in two schemes, expressive and standard. The scheme sets how a product feels; most motion in a product uses one scheme [M3: styles/motion/overview].
- A spring has a kind and a speed. Spatial springs move something (position, size, shape) and can overshoot; effects springs change something (colour, opacity) and never overshoot. Speed is fast, default or slow [M3: styles/motion/overview/how-it-works].
- The easing and duration system is the older one. M3 still uses it for transitions; this CMS drives transitions with springs as well (see [Transitions](motion-transitions.md)) [M3: styles/motion/easing-and-duration/tokens-specs].
- A site has a third scheme of its own, `calm`: what moves does so quickly without overshooting, and sections appear at once (`lib/motion.ts`).

## Specs

| Token | What it is |
| :--- | :--- |
| `--mo-sys-motion-spring-{fast,default,slow}-{spatial,effects}` | The spring as a CSS `linear()` timing function, used as `transition: transform var(--mo-sys-motion-spring-fast-spatial)`. |
| `--mo-sys-motion-spring-{fast,default,slow}-{spatial,effects}-duration` | The spring's duration. |

- The scheme is the owner's choice (Appearance › Motion, `src/data/motion.json`, `{ "scheme": "expressive" }`); while the owner has chosen none, the theme's (`"motion"` in `theme.json`); else `standard` (`schemeInUse`, `lib/motion.ts`).
- The site writes the scheme's springs into the `<head>` as CSS variables (`motionCss`) with `data-motion` on `<html>`. Scripts that animate read the same springs (`motionSpring`, `motionTiming`, `lib/motion.ts`).
- Schemes are in `lib/motion-schemes.mjs`; the springs of `expressive` and `standard` are M3's tokens `md.sys.motion.spring.*`.

## Guidelines

1. **Springs only.** Every `transition` and `animation` takes its timing from a `--mo-sys-motion-spring-*` token. A theme or app never writes a duration or a curve of its own (skill `theme`). The one exception is a continuous indicator, such as a progress bar, which has no start or end to settle.
2. **The right kind.** Spatial for what moves or changes shape, effects for colour and opacity. Speed follows size: small parts `fast`, part-screen moves `default`, full-screen moves `slow` (decision of 1 Dec 2026, page transitions plan, rule 7).
3. **Reduced motion gives less.** Motion is written inside `@media (prefers-reduced-motion: no-preference)`. A visitor who has asked for reduced motion gets no slide, scale or growing shape, only a subtle fade [M3: styles/motion/transitions/applying-transitions; MWG: motion].
4. **Nothing waits for motion.** A move never delays first paint or an action [MWG: performance].
5. **Animate only what the compositor can move.** Move with `transform` and `opacity` (or the individual `translate`), not `left`, `top` or other layout properties [MWG: motion].
6. **A theme provides only its scheme.** A theme has no other motion setting; what a transition needs from a theme is on [Transitions](motion-transitions.md) (decision of 1 Dec 2026, rule 6).

## Accessibility

No rule until the base theme (CLAUDE.md). Reduced motion (guideline 3) is part of M3's applying-transitions guidance and stays.

Checked: 9 Dec 2026 · M3: styles/motion/overview, styles/motion/overview/how-it-works, styles/motion/easing-and-duration/tokens-specs, styles/motion/transitions/applying-transitions · MWG: motion, performance · Every site: a site moves by the scheme its owner chose, else its theme's, else `standard`; a theme or app uses the spring tokens and writes no timing of its own.
