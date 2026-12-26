# Naming conventions

Every name in Morpheme follows one source: Material 3 for components, classes and tokens, schema.org for data, and Morpheme's own terms for what neither has

A button with one variant and one state, and the names that belong to it:

```html
<button class="mo-button mo-button--filled" aria-expanded="false">
  <span class="mo-button__label">More</span>
</button>
```

```css
.mo-button--filled {
  background: var(--mo-comp-button-filled-container-color);
}

.mo-button[aria-expanded="true"] {
  background: var(--mo-sys-color-primary-container);
}
```

```json
{ "@type": "ItemList", "componentType": "FilledCard" }
```

- **Material 3's names:** a component, its variants and its tokens keep Material 3's names, with the `mo` prefix
- **BEM for classes:** `mo-block`, `mo-block__element`, `mo-block--modifier`
- **Variants are modifiers:** and a runtime state is an `aria-*` attribute, never a class
- **schema.org for data:** types in UpperCamelCase, fields in lowerCamelCase
- **One folder per block:** its elements sit inside it

## Material 3 names

Material 3 gives every component, variant, and token a name, and Morpheme uses it everywhere, so a developer or an AI that knows Material 3 already knows Morpheme's names. Only the prefix changes: `md` becomes `mo` in a class, and `md.` becomes `--mo-` in a token.

| Material 3 name | Used as |
| :--- | :--- |
| `md.comp.nav-rail` | The class `mo-nav-rail` and the tokens `--mo-comp-nav-rail-*` |
| `md.comp.rich-tooltip.subhead` | The class `mo-rich-tooltip__subhead` |
| `md.comp.sheet.side` | The class `mo-sheet--side` on an element with `mo-sheet` |
| `md.comp.button.filled` | The class `mo-button--filled` on an element with `mo-button`, and the tokens `--mo-comp-button-filled-*` |
| `md.comp.outlined-card` | The class `mo-card--outlined` on an element with `mo-card`, and the tokens `--mo-comp-outlined-card-*` |
| `md.sys.color.primary` | The token `--mo-sys-color-primary` |
| Filled card | The `componentType` value `FilledCard` |

- **Token names:** [Design tokens](../foundations/design-tokens.md) shows how each dot becomes a hyphen
- **Component names:** a name that Material 3 doesn't have, like the footer or steps, is built from Material 3's parts and takes a plain name of its own, like `mo-footer`
- **Tier:** a token comes from the highest tier that has it: component (`--mo-comp-`), then system (`--mo-sys-`), then reference (`--mo-ref-`)

## Classes

A class follows [BEM](https://en.bem.info/methodology/naming-convention/#two-dashes-style), with the `mo-` prefix. BEM has three parts, and each has one job:

| Part | Form | What it is | Example |
| :--- | :--- | :--- | :--- |
| Block | `mo-block` | A component that stands on its own | `mo-button` |
| Element | `mo-block__element` | A part of a block that means nothing outside it | `mo-button__label` |
| Modifier | `mo-block--modifier` | A variant of a block or an element | `mo-button--filled` |

- **Words:** each part is lowercase words joined by hyphens, like `mo-search-bar__trailing-icon`
- **Block:** the component's Material 3 name, like `mo-nav-rail` and `mo-card`
- **Modifier beside its block:** an element carries both classes, like `mo-sheet mo-sheet--side`, never `mo-sheet--side` alone
- **Variants are modifiers:** filled, tonal, large, and outlined are `--filled`, `--tonal`, `--large`, and `--outlined`. This holds when Material 3 gives a variant a token set of its own: the outlined card is `mo-card mo-card--outlined`, and its tokens keep the name `--mo-comp-outlined-card-*`
- **No global state classes:** there are no `mo-is-*` or `mo-has-*` classes. A variant is a modifier, and a state is an attribute
- **No names from a site:** a class never carries a page's, a site's, or a theme's name

## States

A state that changes while a person uses the page is an attribute, so the markup says what the element is doing and the style follows it.

| State | Attribute |
| :--- | :--- |
| Pressed | `aria-pressed="true"` |
| Selected | `aria-selected="true"` |
| Expanded | `aria-expanded="true"` |
| Disabled | `aria-disabled="true"`, or `disabled` on an element that has it |
| Current page | `aria-current="page"` |
| Dragged | `data-dragged` |

- **`aria-*` first:** use the element's own attribute when it has one, and an `aria-*` attribute when the state has one
- **`data-*` when none fits:** a state that has no `aria-*` attribute is a `data-*` attribute, like `data-dragged`
- **A style reads the attribute:** write `.mo-button[aria-expanded="true"]`, never a class that a script adds
- **A variant isn't a state:** a variant is chosen once, in the data, and is a modifier. A state changes while the page is open

## Type scale

A class that applies one style of Material 3's type scale is `mo-typescale-` and the style's name, like `mo-typescale-body-medium` and `mo-typescale-label-large`. It is Material Web's `md-typescale-*` class with the `mo` prefix. It stands alone, so it isn't a block, an element, or a modifier, and any element can carry it:

```html
<p class="mo-typescale-body-medium">Saved</p>
```

- **Tokens:** the class reads the style's size, line height, weight, and tracking tokens, `--mo-sys-typescale-*`, so a theme changes the style once
- **Fifteen styles:** one class for each role of the scale, from display large to label small

## Folders and files

- **One folder per block:** a block's code lives in one folder named after the block, and each element has a file of its own inside it, so a small part never hides in a large file
- **Small parts:** each file does one job, and a larger part is made by putting smaller parts together
- **App folders:** an app's folder is named in lowercase words joined by hyphens, like `link-checker` and `cookie-banner`
- **TypeScript:** types and components are UpperCamelCase, functions and variables lowerCamelCase, and constants CONSTANT_CASE, as in the [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)

For example, a button's folder:

```
button/
  button.css
  label.tsx
  icon.tsx
```

## Data

Data names come from [schema.org](https://schema.org), so a name is one an AI and a search engine already know.

| What | Form | Example |
| :--- | :--- | :--- |
| A type | UpperCamelCase | `ItemList`, `WebPage`, `Product` |
| A field | lowerCamelCase | `itemListElement`, `translationOfWork` |
| A `componentType` value | Material 3's variant name, as a type name | `FilledCard`, `HeroCarousel`, `SegmentedList` |
| An ID | `@id`, short and permanent | `b4m9` |

- **Where schema.org has no name:** use its style, lowerCamelCase and plain words, like `componentType` and `columnSpan`. [Deviations from schema.org](../data/schema-org-differences.md#deviations-from-schemaorg) lists each one
- **Never a component's name:** a type follows what the content is, never the component that shows it
- **App names:** the build scopes an app's CSS with its folder name, like `[data-mo-app="events"]`, and names its own tokens the same way, like `--mo-app-events-gap`. See [Override a token for a block](../apps/components.md#override-a-token-for-a-block)

## Terms

These words always mean one thing, on every page and in every interface.

| Term | Means | Instead of |
| :--- | :--- | :--- |
| Block | One piece of content on a page, placed by a `::block{#id}` line | None |
| Template | One or more blocks saved to reuse, with copies that stay linked. See [Templates](templates.md) | Saved block |
| Dynamic | A setting of a block that fills it from a data source. It isn't a type of block. See [Make a block dynamic](blocks.md#make-a-block-dynamic) | Dynamic block as a kind |
| Layout | A page built once for every page of one kind. See [Layouts](../data/pages-and-posts.md#layouts) | Page template |
| Supporting pane | The pane beside a page's main content that holds related content, such as a table of contents. See [Panes](../foundations/layout/scaffold/panes.md). It is stored as the `supportingPane` global, which is schema.org's `WPSideBar` | Sidebar, aside |
| Side sheet | A panel at the side of the screen that holds extra content or controls, such as the editor's panels. See [Side sheet](../components/side-sheet/overview.md) | Sidebar |
| Expanded navigation rail | The navigation rail with labels, which replaces a navigation drawer | Navigation drawer |
| Navigation rail (block) | The block that shows the collapsed navigation rail, a narrow column of icons. The editor's main menu uses it. See [Collapsed navigation rail](../components/navigation-rail/collapsed.md#as-a-block) | None |
| Navigation sidebar | The block that shows only the expanded navigation rail, a wider column of icons and labels, and what a site's main menu uses. See [Expanded navigation rail](../components/navigation-rail/expanded.md#as-a-block) | Navigation drawer, sidebar on its own |
| Breakpoint | A width where a layout changes: compact, medium, expanded, large, and extra-large. The page frame and navigation measure the window, and a block counts the grid columns it covers | Window size |
| Gateway | The one place where a site's CMS and its apps reach anything outside themselves. See [Gateway](../gateway/overview.md) | Interface, adapter |
| Contract | The operations one kind of outside source answers, as `gateway.storage`, `gateway.media`, `gateway.auth`, `gateway.backup`, `gateway.deploy`, `gateway.email`, and `gateway.api` | Interface |
| Provider app | An app that fills in a contract for one provider, like an email service | Adapter |
| Archive | What removing anything does: it keeps the document so it can be restored, and its address answers 410 Gone | Delete |

- **Delete:** permanent deletion exists only for what is already archived, and it is how personal data is erased
- **Contract and provider app:** Morpheme keeps provider code only for where the site's content and files are kept: a database or GitHub, and a file storage. You choose them when you install the site. All other provider code lives in provider apps

## Read more

- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Material 3](../foundations/material-3.md), for how Morpheme builds on Material 3
- [Data model](../data/overview.md), for the fields of every stored type and the deviations from schema.org
- [Blocks](blocks.md), for what a block is and how a block becomes dynamic
- [Templates](templates.md), for saving blocks to reuse
- [Gateway](../gateway/overview.md), for the contracts and the apps that fill them in
- [Two Dashes style](https://en.bem.info/methodology/naming-convention/#two-dashes-style) in BEM, for how blocks, elements, and modifiers are written
- [Design tokens](https://m3.material.io/foundations/design-tokens/overview) in Material 3, for how Material names its tokens

## What's missing

- How an app names its own blocks and their classes, and whether its classes carry the `mo-` prefix

## Open questions

None.
