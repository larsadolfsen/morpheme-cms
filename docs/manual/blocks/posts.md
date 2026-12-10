# Blog posts

The Blog posts block shows posts of the site as a list: all of them, some by tag, or the ones a writer picks. Type: `posts`.

## Overview

- Built of the theme's `List` and `ListItem` (`theme/ui/List.tsx`): each post is one row with its image before it, its date and reading time over its title and its description under it [`theme/components/PostList.tsx`; M3: components/lists/specs, Anatomy: Overline, Label text, Supporting text, Leading media].
- M3 component: Lists, in its Expressive variant (M3 marks the baseline list "Not recommended") [M3: components/lists/specs, Variants; skill `material-3`, rule 4].
- The block reads the site's posts. It stores no post, only which ones to show [`src/standard/posts/index.tsx` `postsOf`; `src/standard/site.ts`].
- Contract: `src/standard/posts/` (`index.tsx`, `view.ts`, `load.ts`, `shared.ts`) and `src/standard/columns.ts`. Look: `theme/blocks/posts/View.tsx`, `theme/components/PostList.tsx`, `BlogPosts.tsx`. How the files fit: [definition.md](definition.md).
- Group *Insert › content*, icon `newspaper`. *Block settings* holds every choice below; no part of a post is typed in the block [`src/standard/posts/index.tsx` `inline`].
- The block has no heading, label or intro of its own: they are the text's [`src/InlineLiveList.tsx`, header comment].
- The demo shows every design and choice on `/blocks/blog-posts/` [`scripts/demo-blocks.mjs` `blockPages`].

## Fields

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `design` | list (empty), `featured` | list | *Design*: *List*, or *Newest large* (the newest post large over the list of the rest). |
| `show` | `all`, `categories`, `picked` | `categories` | *Which posts*: *All*, *A number*, *Selected*. Required. |
| `categories` | tags of the site | none | *Tags*. Only with `all` or `categories`. Empty: every post. |
| `count` | 3, 4, 5, 6 | 3 | *Number*. Only with `categories`. |
| `order` | `newest`, `random` | `newest` | *Order*. Only with `categories`. |
| `picked` | posts of the blog, at most 6 | none | *Blog posts*. Only with `picked`. Required. |
| `link` | a tag, or none | none | *Link "All posts"*: a tag or the whole blog. Only with `categories` or `picked`. |
| `columns` | on, off | on | Only with the list design. On: as many columns as the list's own width fits. Off: one column. |

[`src/standard/posts/index.tsx`; `src/standard/columns.ts`; `src/i18n/en-US/blocks.ts` `posts`]

- **What it shows.** `all`: every post, or every post with one of the tags. `categories`: the `count` newest, or `count` picked at random from the posts with one of the tags. `picked`: the posts in the order written [`src/standard/posts/index.tsx` `postsOf`; `src/standard/posts/load.ts`].
- **Random.** The page holds every post it picks from. A script right after the list shows `count` of them on each visit. Without script the newest `count` show [`theme/components/PostList.tsx`, header comment and `PICK`].
- **The link under the list.** With `all` there is none. Otherwise it says the shared text `all` (*All posts*) and goes to the blog, or says `allAbout` (*All posts about {tag}*) and goes to a tag's page when `link` picks one, or when `categories` holds exactly one tag. A tag that has no page of its own on the blog gives the blog's link [`src/standard/posts/index.tsx` `postsOf`; `src/standard/posts/shared.ts`].
- **No post.** The list design with no post shows nothing. The *Newest large* design with no post shows the theme's note that there are none, and a link to all posts [`src/standard/posts/load.ts`; `theme/components/BlogPosts.tsx`].
- **Shared texts** (*Blocks › Blog posts*): `all`, up to 30 characters, and `allAbout`, up to 40, with `{tag}` for the tag's name in lower case. They start in the site's language [`src/standard/posts/shared.ts`; `src/i18n/en-US/blocks.ts`].
- **In the editor.** The card shows the posts as the site picks them. With `all` it draws the first five and says how many more there are. With `random` it draws the newest and says how many it picks from [`src/standard/posts/view.ts` `viewOf`].

## Look

- Classes: `mo-block-posts__in-text` on the block's root, `mo-block-posts__rows` with the list design, `mo-post-list` on the list, `mo-block-posts__all` on the link, `mo-block-posts__note` for the editor's notes. A block in the text takes `mo-is-in-text` [`theme/blocks/posts/View.tsx`; `docs/class-names.md`].
- **List.** One row per post. The leading image is 88 dp square below 600 dp and 128 dp from 600 dp (`--mo-comp-list-item-image-size`); a post with no image shows an empty tile in *Surface container high* [`theme/styles/tokens/base/comp/list.css`; `theme/styles/site-logo-post.css`].
- **Columns.** With `columns` on the rows sit in as many columns as the list's own width fits, each at least `--mo-comp-block-list-column-min` (30 rem for posts, because a row has a thumbnail). It follows the list's width, not the window's [`theme/styles/blocks/text-section.css`; `theme/styles/tokens/blocks/sys.css`; MWG: `responsive-design`; M3: components/lists/guidelines, Line length, "A multi-column layout can help break up content"].
- **Newest large.** The newest post's image and text side by side from expanded windows (840 dp), stacked below; the other posts as the list under it. M3 prints no such layout; it is the theme's, kept by the owner's decision [`theme/styles/site-blog.css`; `specs/2026-12-03-shared-item-design.md` §13, point 1].
- **Row type.** The post's date and reading time are the row's overline, one line. The title is the label text. The description is the supporting text [`theme/components/PostList.tsx`; M3: components/lists/specs, Overline].
- Colours, shapes and states are the List's M3 tokens (`--mo-comp-list-…`) [`docs/css-tokens.md`].

## Guidelines

- **Pick what the page needs.** Use `categories` with a tag to show one subject's newest posts. Use `picked` for a fixed few. Use `all` only where the page is the blog's own [`src/standard/posts/index.tsx`].
- **Keep the description short.** Supporting text is one to three lines [M3: components/lists/guidelines, Label & supporting text, "Limit supporting text to one to three lines"].
- **A row is one link.** Its whole row goes to the post; no button sits inside it [M3: components/lists/guidelines, Icons, "To add a trailing action, use an icon button instead"].
- **Visuals lead.** The image is at the leading edge of every row, in the same place [M3: components/lists/guidelines, Leading media].
- **Use the theme's `List`.** Never write a row's markup or CSS [skill `developer`, *The hard rule*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Looks.** The decision gives Blog posts five looks, stored in `style`: `list` (default), `featured`, `cards`, `carousel` and `table`, each drawn by the shared view of that block, with no Change type [owner, 3 Dec 2026, decision 10: "dynamic blocks also should be able to change looks", "Yes, in 0.19.12"; `specs/2026-12-03-shared-item-design.md` §13; `specs/2026-12-05-1-0-contract-settlement-design.md` §2.2]. The code has two, `list` and `featured`, in `design`.
- **Row height and the description.** The decision sizes a row by its tallest element, with no equal height, and cuts the description at three lines [`plans/2026-12-04-token-pattern.md`, *Three questions … answered by Material 3*, 1 and 2; M3: components/lists/overview, "The tallest element within a list item determines the list item's height"]. The code sets every row to three lines (`lines={3}`) and cuts the description at two (`-webkit-line-clamp: 2`, `theme/styles/site-logo-post.css`).

## Open

- **A heading and intro.** `src/standard/posts/index.tsx` lists `heading` and `intro` as inline fields and says they are typed above the posts, while `src/InlineLiveList.tsx` says the block has no head of its own, and the view draws none. No decision says which holds, so the page says only that the text holds the heading.

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/lists/overview, /specs, /guidelines, /accessibility · MWG: `responsive-design` (container-based columns) · Every site: gets the same designs and choices over its own posts and tags; a theme changes a row through the List's M3 tokens, `PostList.tsx` and `BlogPosts.tsx`.
