# CLI

The `morpheme` command builds and checks a Morpheme site from its folder.

```sh
npx morpheme check:content
```

## Commands

| Command | What it does |
| :--- | :--- |
| `morpheme images` | Makes the smaller sizes of the site's uploaded images, and a still for each YouTube or Vimeo video on the site. |
| `morpheme check:content` | Checks every block of the site's pages and data files by the editor's own rules, so a broken page is never built. |
| `morpheme after-build` | Writes what the Worker and the editor read from `dist/`: the scheduled pages, the link counts and the page colors. |
| `morpheme ci-build` | The Cloudflare build command. It takes the content lane when only content changed since the live commit, and the full lane otherwise, then builds. |
| `morpheme check:editor` | Checks that the editor can save every page and post without changing the site. |
| `morpheme check:worker` | Checks what the editor asks of GitHub through the site's Worker, and the Worker's cache of the site's files. |
| `morpheme check:screens` | Opens every screen of the editor in a browser, on a phone and a computer, and fails on errors and layout problems. |
| `morpheme check:preview` | Checks that the editor's Preview of a page gives the same markup and style as the page on the built site. |
| `morpheme check:themes` | Runs the content check, the build and the editor's screens with each installed theme. |
| `morpheme check:contrast` | Measures the contrast of every block's text, icons and control borders on the built site and in the editor, light and dark. |
| `morpheme accessibility` | Measures the theme in use against the WCAG 2.2 AA checks and writes its score to the theme's `accessibility.json`. It never fails on a theme's values. |
| `morpheme migrate` | Rewrites pages and posts that use a block from an earlier version to the form the editor writes. `--check` only lists them. |
| `morpheme locale <code>` | Run once in a new site: lays `i18n/<code>/` over the site, sets its locale and deletes `i18n/`. |

`morpheme` without a command, or with one it doesn't have, lists every command and exits with `1`.

The starter's `package.json` wires these up: `npm run build` is `astro build && morpheme after-build`, with the content check and the image sizes before it, `npm run dev` makes the image sizes first, and `npm run check` runs Prettier, the types and the content, editor and Worker checks.

## Output

- A message names the file, and the line when there is one.
- A command exits with `0` when it passes and `1` when it fails.

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/): the standard, at level AA, that `morpheme accessibility` measures a theme against.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees.
- [Apps](apps.md): the after-build steps the build runs for each app.

## Notes

- These are the commands in the code today (`bin/`). Several belong to today's static build and git storage: `after-build` and `ci-build` work on the built `dist/` and the live commit, `check:worker` checks what the editor asks of GitHub, and `images` writes the smaller sizes into the site's folder (`scripts/responsive-images.mjs`). Which commands stay once every page is rendered on demand from the site's database isn't decided yet. See [Data](data.md)
- `bin/` also has `check:demo`, `compare-html`, `app-workers`, `app-screenshots`, `theme-screenshots`, and `editor-icons`, which this page doesn't list
