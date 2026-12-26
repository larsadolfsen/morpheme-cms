---
name: build-component
description: Use before you build a new component of Morpheme's own or rebuild one - "component", "new component", "add a component", "variant", "theme/ui", "src/editor/components". The steps, in order; docs/develop/layers.md and Material 3 have the rules.
---

# Build a component

The rules are in [layers.md](../../../docs/develop/layers.md), and this list only gives the order. Something a writer places is a block: use the skill `build-block`. A component for one site goes in that site's app: see ["Components from an app"](../../../docs/apps/components.md#components-from-an-app).

1. **Check that no existing component does the job.** Look in [theme/inventory.md](../../../theme/inventory.md). A variant of an existing component comes before a new one, and a new one needs the owner's yes.
2. **Read the live Material 3 page,** all its tabs (skill `material-3`), and the Modern Web Guidance for the element (skill `modern-web-guidance`). When Material 3 doesn't have the component, build it from Material 3 parts and ask the owner for the name.
3. **Write its page first,** in `docs/components/<name>/` (skill `docs`). A component that only the editor uses has no page there: its rules go in the skill `editor`.
4. **Build it with one job,** from the components and behaviors there are. It knows no block and no theme, and every value comes from a token. Leave out the files it doesn't need:

   | File | What it holds |
   | :--- | :--- |
   | `theme/ui/<Name>.tsx` | The markup and its variants |
   | `theme/ui/<name>.script.ts` | Its script on a site, only when the native element can't do it |
   | `theme/styles/ui/<name>.css` | Its look. List it in `theme/styles/ui.css` and `theme/styles/files.mjs` |
   | `theme/styles/tokens/ui/comp/<name>.css` | Its own tokens, only when Material 3's aren't enough. List it in `theme/styles/ui.css` |
   | `src/themeUi.ts` | Its export, so the editor uses the same component |
   | `src/editor/components/<Name>.tsx` | A component that only the editor uses, in place of `theme/ui/`. Site code never imports it |

5. **Show every variant and state on the parts page,** in `src/editor/screens/developer/`, and add a new component to `site/themeParts.mjs`.
6. **Run `npm run gen:inventory`,** then `npm run check:fast`. Fix what they refuse. Never add a line to a `*.known.json` file. A new name in `scripts/allowed.mjs` needs the owner's yes.
7. **Look at it** in a narrow and a wide window, in light and dark, on the site and in the editor.
