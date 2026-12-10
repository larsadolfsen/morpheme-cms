# Video

The Video block shows a video from YouTube or Vimeo. A visitor sees a still with a play button and the video's title; the video loads only when the visitor plays it. Type: `video`.

## Overview

- The block is a link that stands in for the video: the still, a play button and the title. A press replaces the link with the provider's player; the provider is not contacted before that [`theme/blocks/video/View.tsx`; `lib/video.mjs`, header comment; `theme/layouts/Base.astro`; MWG: privacy, *Third-party audits and mitigations*, "use the Façade Pattern for heavy embeds … load the interactive iframe only after the user clicks"].
- M3 prints no video component. The facade takes its shape from the theme's elevated card (`--mo-comp-elevated-card-container-shape`); where M3 is silent the nearest M3 pattern is used [skill `material-3`, rule 3; `theme/styles/blocks/prose.css`].
- Contract: `src/standard/video/` (`index.tsx`, `view.ts`, `load.ts`, `thumbnail.mjs`). Look: `theme/blocks/video/View.tsx` and the rules for `.mo-block-video__facade` in `theme/styles/blocks/prose.css`. The helpers `lib/video-id.mjs` (which address is a video) and `lib/video.mjs` (the link on the site) are shared by the block, the text's own videos and the stills' script. How the files fit: [definition.md](definition.md).
- Group *Insert › media*, icon `videocam`. The title is typed under the frame where it stands; the link, thumbnail and alternative text are in the block's sheet, opened by the bar's *Change link* [`src/standard/video/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- A video written into the text as an `<iframe>` of YouTube or Vimeo becomes the same link, without a title of its own [`lib/video.mjs`].
- Cards and Carousel draw a video as their media with the same view ([cards.md](cards.md), [carousel.md](carousel.md)) [`src/standard/video/load.ts` `facadeWithThumbnail`].

## Fields

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `url` | a link to a YouTube or Vimeo video, or the code they give to embed it | none | Required. Any form YouTube or Vimeo give is read: `watch?v=`, `youtu.be/`, `/shorts/`, `/live/`, `/embed/`, `vimeo.com/<id>`, an unlisted video's hash, `player.vimeo.com/video/<id>`. Another address is refused with *Paste the link to the video from YouTube or Vimeo*. |
| `title` | text | `Video` | The label under the still and the player's name. |
| `thumbnail` | an image of the site | none | Shown before the video plays, with the image field's crop tools. Without it the video's own still shows. |
| `alt` | text | none | Only with a thumbnail. Empty: the Library's text for the image, else none (the image is decorative). |

[`src/standard/video/index.tsx`; `lib/video-id.mjs` `videoOf`; `src/standard/video/thumbnail.mjs`]

- **The video's own still.** At build time `scripts/video-thumbnails.mjs` fetches each video's still and writes it into the site (`/images/_video/<site>-<id>-480.webp` and `-960.webp`), so a visitor gets it from the site and nothing from YouTube or Vimeo until play. A still that could not be fetched leaves the plain box [`scripts/video-thumbnails.mjs`, header comment].
- **A thumbnail of the site** is the still before all of those, and no provider is asked for a still [`src/standard/video/view.ts`, header comment; `load.ts`].
- **The player.** YouTube plays from `youtube-nocookie.com`; Vimeo plays with `dnt=1`; both start with `autoplay=1` [`lib/video-id.mjs` `player`; MWG: privacy, "use privacy-preserving options for embeds when available (e.g., `youtube-nocookie.com`)"].
- **In the editor** a still the site does not have yet is asked of YouTube or Vimeo, so the editor shows the frame. The site never does this [`src/standard/video/view.ts` `stillElsewhere`].
- The editor shows an empty box while the link is not a video. The site shows nothing for it [`src/standard/video/view.ts`; `load.ts`].

## Look

- Classes: `mo-block-video__facade` on the link, `mo-block-video__facade-still` when it has a still, `mo-block-video__facade-image` around the image and `mo-block-video__facade-title` on the title. `mo-is-flush` takes the text's margin away in the editor [`theme/blocks/video/View.tsx`; `docs/class-names.md`].
- The box is 16:9 and the width of the text. Without a still it is a tint with the play button above the title. With a still the image fills the box, the play button sits in its middle and the title at the bottom over a shade [`theme/styles/blocks/prose.css`].
- The title ends after two lines with "…"; the link's name is the whole title [`theme/styles/blocks/prose.css`].
- In a Card or a Carousel the video is the media: flush against the top and sides, no margin, no corner of its own, and the played player keeps the still's box so the card does not grow [`theme/styles/blocks/prose.css`].
- The still is a lazy image with `srcset` for 480 and 960 px, drawn in the theme's `ImageFrame`. The block has no `<video>` element, so the guide's `loading="lazy"` rule for `<video>` and its `poster` is not used; the image is deferred the same way, and the player loads only after a press [`theme/blocks/video/View.tsx`; MWG: lazy-load-video-and-audio, "Defer downloading offscreen video and audio assets, including video poster images"].
- A theme draws the frame in `theme/blocks/video/View.tsx` and its rules, and keeps the link, the `data-video` and `data-title` attributes and the still's markup, because the site's script reads them [`theme/layouts/Base.astro`].

## Guidelines

- **Never put a provider's iframe in the page.** The block is the only way a video comes in: the player loads after a press [MWG: privacy, *Third-party audits and mitigations*].
- **Give the video a title.** The title is the link's name and the player's name; without one the name is "Video" [`src/standard/video/load.ts`; `view.ts`].
- **Use a thumbnail of the site when the video's still does not fit** (wrong crop, no still). The thumbnail never contacts a provider [`src/standard/video/load.ts`].
- **Play on press.** A plain press replaces the link with the player and moves the focus to it. A press with a modifier key, or without script, opens the video's page on YouTube or Vimeo [`theme/layouts/Base.astro`; `lib/video.mjs`, header comment].
- **The player's frame** gets `referrerpolicy="strict-origin-when-cross-origin"` and the permissions `autoplay; encrypted-media; picture-in-picture; fullscreen` [`theme/layouts/Base.astro`; MWG: privacy, *Privacy-Preserving Headers*].
- **A video is not a page.** A card with a video has no page link ([cards.md](cards.md)).
- **Demo.** `/blocks/video/` shows the block [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **A fallback in `var()`.** `prose.css` sets the frame's corner as `var(--mo-comp-elevated-card-container-shape, var(--mo-comp-block-radius))`. The decision reads each `--mo-` token with no fallback [CLAUDE.md, *No backwards compatibility, no fallback*; `theme/styles/blocks/prose.css`].

## Open

- **The still's fixed colours.** The frame with a still sets `#000`, `#fff` and a black gradient (`rgb(0 0 0 / 0.15)` to `0.75`), and the play button a black shadow. `docs/material-deviations.md` records them as CS6 (13 Nov 2026), before the 21 Nov 2026 rule that an older deviation stands only where the owner kept it. Whether CS6 is still in force, or the scrim and its on-colour come from M3's `scrim` role, is not known. The page states neither [`docs/material-deviations.md`, CS6; skill `material-3`, rules 5 and 6; CLAUDE.md, *Colours in editor-drawn block parts*].

Checked: 10 Dec 2026 · M3: none (M3 prints no video component) · MWG: privacy, lazy-load-video-and-audio · Every site: gets the same block, with the still and the player loaded as above; a theme redraws the frame in `theme/blocks/video/` and keeps the link and its data attributes, and an app never replaces the block.
