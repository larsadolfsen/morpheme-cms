# AGENTS.md

This site runs on Morpheme CMS. Read the docs for the installed version before you change anything:
`node_modules/@morphemecms/cms/docs/llms.txt` is the index, and it links one page per topic. The same docs are at
[morpheme.dev](https://morpheme.dev/llms.txt).

## Where things go

- **Content:** pages, posts, products, and settings are saved through the gateway's storage contract, by the editor at
  `/editor/` or by an assistant through the site's MCP server at `/mcp`. Don't write content into files.
- **A new kind of block or a feature:** an app in `src/apps/<id>/`. See `docs/apps/overview.md`. For a block, follow the
  steps in `.claude/skills/build-block/SKILL.md`.
- **How the site looks:** the site's colors and tokens are settings. Anything more is the site's own theme in
  `src/themes/<id>/`. See `docs/develop/themes.md`.
- **Morpheme itself:** never edit `node_modules/@morphemecms/cms/`. An update replaces it.

## Names

Use the names Morpheme already uses: [schema.org](https://schema.org) for content and its fields, Material 3 for
components and variants, and Material 3's token names with the prefix `--mo-` for design tokens.

## Checks

Run `npm run check` before every push.
