---
name: build-block
description: Use before you build or change a block on this site - "block", "new block", "add a section", "a widget on a page", "src/apps". The steps, in order; the installed docs have the rules.
---

# Build a block

The rules are in `node_modules/@morphemecms/cms/docs/develop/blocks.md`, and this list only gives the order. Paths that start with `docs/` are in `node_modules/@morphemecms/cms/`.

1. **Check that no existing block does the job.** Look in `docs/develop/blocks/` and in this site's `src/apps/*/blocks/`. Use a variant or a setting of an existing block before you make a new one.
2. **Read `docs/develop/blocks.md` and choose the kind of block.** See "Kinds of blocks". A block that shows a list is an Entries block.
3. **Build it from existing components,** in `src/apps/<app>/blocks/<block>/`, with no buttons, fields or scripts of its own and no import of another block. `docs/components/` has one folder for each component. When none does the job, add one to the app: see "Components from an app" in `docs/apps/components.md`.
4. **Run `npm run check`.** First add the block to the app's `check-page.md`. The check names the file and what to use instead. Fix the block, never the check.
5. **Look at it on a page.** Place the block, run `npm run build` and then `npm run preview`, and look at it in a narrow and a wide window.
