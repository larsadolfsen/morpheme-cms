---
name: build-block
description: Use before you build a new block of Morpheme's own or rebuild one - "block", "new block", "add a block", "theme/blocks", "src/standard". The steps, in order; docs/develop/blocks.md has the rules.
---

# Build a block

The rules are in [blocks.md](../../../docs/develop/blocks.md), and this list only gives the order. A block for one site goes in that site's app instead.

1. **Check that no existing block does the job.** Look in [docs/develop/blocks/](../../../docs/develop/blocks), `src/standard/` and `theme/blocks/`. A variant or a setting of an existing block comes before a new block.
2. **Read `blocks.md` and choose the kind of block.** See ["Kinds of blocks"](../../../docs/develop/blocks.md#kinds-of-blocks). A block that shows a list is an Entries block. Its page in `docs/develop/blocks/` comes before the code (skill `docs`).
3. **Build it from existing components** in `theme/ui/`, with no buttons, fields or scripts of its own. When no component does the job, ask the owner for one: never draw it inside the block.
4. **Run `npm run check:blocks`,** then `npm run check:fast`. Fix what they refuse. Never add a line to `scripts/blocks.known.json`.
5. **Look at it on a page.** Add it to the demo, and look at it in a narrow and a wide window, on the site and in the editor.
