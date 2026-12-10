# The Morpheme manual

The one place that says how `@morphemecms/cms` works and how it is built, for people and for LLM sessions.

## How to use it

- Read the page for the part you touch before you change it. Each page states what holds now, and nothing else.
- Every rule names its source in brackets: a Material 3 page, a Modern Web Guidance guide id, or the owner's decision with its date.
- Where two sources clash, Material 3 decides how a thing looks, behaves and is named, and Modern Web Guidance decides how the code is built. Material 3 wins on a clash [CLAUDE.md, *The order of priority*].
- Every rule holds for every site, theme, menu, layout, app and content. A number measured on one site decides nothing.
- A rule that is not in the manual is not a rule. Older plans, specs and loose docs are not sources of decisions.

## Sections

| Section | What it holds |
| :--- | :--- |
| [Get started](get-started/index.md) | What Morpheme is, who it is for, the order of priority and where each part of the repository lives. |
| [Develop](develop/index.md) | How the editor, the site, the Worker and the contracts for themes, apps and icon packs work, and how a change reaches the sites. |
| Foundations | The rules Material 3 sets for layout, colour, motion and writing, as the CMS applies them: [foundations/index.md](foundations/index.md). |
| Styles | Tokens, colour, typography, shape, elevation and icons: [styles/index.md](styles/index.md). |
| Components | Every UI component of the theme: [components/index.md](components/index.md). |
| Blocks | The standard blocks a site has without an app: [blocks/index.md](blocks/index.md). |

Checked: 9 Dec 2026 · M3: none · MWG: none · Every site: this page holds for every site; it only points to the pages that state the rules.
