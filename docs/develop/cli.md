# CLI

The `morpheme` command builds and checks a Morpheme site from its folder.

```sh
npx morpheme check
```

## Commands

| Command | What it does |
| :--- | :--- |
| `morpheme build` | Checks the content, makes the image sizes, builds the site and runs the apps' after-build steps. Cloudflare runs it on each commit. |
| `morpheme images` | Makes responsive image sizes and video stills for new files in `public/media/`. |
| `morpheme check` | Checks the content, the editor and the Worker. Run it before you push. |
| `morpheme check:screens` | Opens the editor and the site in a browser on a phone and a computer, and fails on errors and layout problems. |
| `morpheme check:themes` | Runs `check:screens` with each installed theme. |
| `morpheme accessibility` | Checks every page against WCAG 2.2 AA with the site's theme. |
| `morpheme screenshots` | Takes the screenshots for an app or a theme in the store. |

The starter's `package.json` maps `npm run build`, `npm run check` and `npm run dev` to these commands.

## Output

- Every message is in English and names the file, and the line when there is one.
- A command exits with `0` when it passes and `1` when it fails.

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/): the standard that `morpheme accessibility` checks every page against, at level AA.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees.
- [Apps](apps.md): the after-build steps the build runs for each app.
