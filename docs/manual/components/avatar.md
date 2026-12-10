# Avatar

The avatar is a round mark of 40 dp that shows a letter or a small image. It leads a list item and tells the person at a glance which item the row is about. M3 has no page for the avatar; it is a CMS part.

## Overview

**Built from:** M3's *Lists*, where the avatar is one of the leading elements of a list item ("Leading slots can contain: Elements: Avatar, checkbox, icon, image, radio button, switch, or video thumbnail"; anatomy: "Container and label text are required. All other elements are optional: … Leading avatar, Leading icon, Leading media - image or video"). The size, the colours, the shape and the label type are M3's list tokens `md.comp.list.list-item.leading-avatar.*` and `leading-avatar-label.*`. Level of the order of priority: 1 for the list it sits in (M3 prints an Expressive list and calls the baseline list "Not recommended"), 2 for the avatar itself, which M3 prints only as these tokens.

- Use an avatar to lead a list item whose subject is a person, a place or a named thing. Use an icon when the item is a kind of thing, and an image or a video thumbnail when the picture is the content [M3: lists/specs, anatomy and slots].
- Use the letter of the item's name when there is no image. The row's text names the item, so the avatar never carries the only name [M3: lists/specs, "Container and label text are required"].
- Use one leading element per item. The avatar never shares the leading slot with an icon or a checkbox [M3: lists/specs, "Use only one selection interaction per list item"].

[Source: https://m3.material.io/components/lists/specs, M3 token data `docs/m3-tokens/md.comp.list.json`]

## Specs

Files: `theme/ui/Avatar.tsx`, `theme/styles/ui/avatar.css`, `theme/styles/tokens/ui/comp/avatar.css`. In the editor, import `SiteAvatar` and `siteAvatarClass` from `src/themeUi.ts`; the theme imports `Avatar` and `avatarClass` from `@theme/ui/Avatar`. `src/ui.tsx` has no wrapper. Inside a list, give `leadingAvatar` to the list item (a string is the letter, `{ src, alt? }` is an image) and do not draw the avatar yourself.

| Item | Value | Source |
| :--- | :--- | :--- |
| Size | 40 dp (`--mo-comp-avatar-size`) | `md.comp.list.list-item.leading-avatar.size`: 40 dp |
| Shape | full corner, a circle | `leading-avatar.shape`: `md.sys.shape.corner.full` |
| Container | primary container | `leading-avatar.color`: `md.sys.color.primary-container` |
| Letter | on primary container | `leading-avatar-label.color`: `md.sys.color.on-primary-container` |
| Letter type | title medium: 16 dp, line height 24 dp, tracking 0.15, weight 500 | `leading-avatar-label.type` |
| Element | `<span class="mo-avatar">` with the letter; with an image, an `ImageFrame` carrying the class, the `<img>` inside, `loading="lazy"` | `Avatar.tsx` |
| Props | `children` (the letter or letters), `image` (`{ src, alt? }`), `className` | `Avatar.tsx` |
| Class | `mo-avatar` (`avatarClass`) | `Avatar.tsx` |

A person who restyles the avatar sets `--mo-comp-avatar-size` on it, as declared in `theme/styles/tokens/ui/comp/avatar.css`.

M3's text omits: the avatar's colours, shape, size and label type (they are in M3's token data, `docs/m3-tokens/md.comp.list.json`, not in the page text) and the avatar's own padding (it takes the item's leading space).

## Guidelines

1. **Draw it through the list item.** A list item's `leadingAvatar` draws the avatar with the item's leading space and, for a letter, hides it from assistive technology; use `Avatar` on its own only where no list item holds it [M3: lists/specs, "Use standard list item padding"].
2. **Give the letter, not a word.** Pass one or two letters from the item's name in `children`. The letter is hidden from assistive technology, so the row's text must name the item [M3: lists/specs, "Container and label text are required"].
3. **Leave `alt` out when the row names the item.** An avatar image with no `alt` gets an empty one; give `alt` only where the picture says something the row's text does not.
4. **Let the frame load the image.** An avatar image sits in `ImageFrame` with `sized={false}`, so the 40 dp circle holds its place and shows the skeleton until the image is there; read [image-frame](image-frame.md) and [skeleton-loader](skeleton-loader.md). The skeleton's circle kind takes its size from `--mo-comp-avatar-size`, so an avatar and its skeleton stay the same size.
5. **Keep the colours to the roles.** The avatar reads the primary container and its on-colour; a theme changes them through the M3 roles, never through a fixed colour [M3: lists/specs, colour roles].
6. **Do not frame it.** The avatar has no border, ring or shadow; its container colour is its only edge.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/lists/specs; token data `docs/m3-tokens/md.comp.list.json` · MWG: none read · Every site: every site, theme and app draws the avatar through the same `Avatar` with the same M3 tokens; a theme changes it by setting `--mo-comp-avatar-size` and, once declared, the other `--mo-comp-avatar-*` tokens.
