# Elevation

How far one surface stands above another, shown by a tonal surface colour, a shadow or a scrim.

## Overview

- Material 3 has six levels, 0 and +1 to +5. A resting part sits on levels 0 to +3; +4 and +5 are for interaction (hover, dragged) [M3: styles/elevation/applying-elevation].
- Level tokens carry no shadow and no colour of their own; the product decides how a level is shown [M3: styles/elevation/tokens].
- Surfaces separate by tonal difference by default. Use a shadow when a surface needs protection on a busy background or when it lifts for interaction. Fewer shadows have more power [M3: styles/elevation/applying-elevation].
- A scrim uses the scrim role at 32 % opacity, under modals and expanded navigation [M3: styles/elevation/applying-elevation].
- A part keeps the default elevation M3 gives it; hover and focus usually raise it one level [M3: styles/elevation/tokens].

## Specs

| Token | What it is |
| :--- | :--- |
| `--mo-sys-elevation-level0-color` … `-level5-color` | The level's colour (the surface-container roles). |
| `--mo-sys-elevation-level0-shadow` … `-level5-shadow` | The shadow of an elevated object and of a lift. Level 0 is no shadow. |
| `--mo-sys-elevation-level1-rest-shadow` … `-level5-rest-shadow` | The shadow of a surface at rest on that level: none in Material, because M3 shows a surface's level by its tone (owner, 20 Nov 2026). |
| `--mo-comp-<part>-…-container-elevation` | A part's level for each state. |

Files: `theme/styles/tokens/ui/ref.css` (values), `theme/styles/elevation.css` (classes), `theme/styles/elevation.test.mjs`.

Classes, for a plain element (a block's own box, a theme's layout, an app's panel): `mo-elevation-0` to `mo-elevation-3` give a surface on that level (colour, on-colour, rest shadow). `mo-elevated-1` to `mo-elevated-3` give only the level's shadow. Never put a class on an M3 part: the part has a level per state in its `--mo-comp-*` tokens, and a class would win the cascade and freeze it (`check:css-values`).

## Guidelines

1. **Read the level from M3's component pages.** The resting level of each part is the one the elevation tokens page prints [M3: styles/elevation/tokens].
2. **Hover raises one level.** A clickable part on a device that can hover steps up one level; dragged it steps up three; focus keeps the rest level, the focus ring shows focus. The change uses the effects spring (`elevation.css`).
3. **A theme sets levels, not parts.** A theme changes `--mo-sys-elevation-level*-color` and `-shadow`, and may give one part another shadow through that part's own variable.

## Accessibility

No rule until the base theme (CLAUDE.md).

Checked: 9 Dec 2026 · M3: styles/elevation, styles/elevation/applying-elevation, styles/elevation/tokens · MWG: motion (hover change respects reduced motion) · Every site: every site gets the six levels; a theme may change their colours and shadows only.
