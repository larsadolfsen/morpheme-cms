# Layers

A site is built in layers: a theme changes tokens, components and behaviors read them, blocks are built from those, and editors, themes, and apps place the blocks

A team block built from the card component, with the token it changes and the layout line that places it:

```css
/* The theme: changes a token, never a component */
:root {
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

```tsx
// The block: an app's view, built from the card component
import Card from '@theme/ui/Card';
import type { TeamView } from './view';

export default function Team({ view }: { view: TeamView }) {
  return (
    <ul className="team" aria-labelledby="team">
      {view.people.map((person) => (
        <li key={person.url}>
          <Card kind="filled" href={person.url} headline={person.name} />
        </li>
      ))}
    </ul>
  );
}
```

```json
{
  "@type": "WebPage",
  "@id": "p3k9w",
  "url": "/about/",
  "text": "## Team\n\n::block{#t7k2}"
}
```

## Overview

- Layers: tokens, components and behaviors, blocks, placement
- Each layer builds on the one before it and never changes it
- A block says what to show, and a component does the work
- Apps add blocks and components, and never edit Morpheme's
- A site never shows a raw component, only a block placed by someone
- The editor follows the same layers: every screen is a layout, and its content is blocks

## Block, component, and app

- **A block** is what a writer places. It says what to show
- **A component** is a part that blocks are built from, like a button or a card. It does the work
- **An app** is a folder that adds to a site: blocks, components, pages, and server code. Its server code reaches outside only through the [gateway](../gateway/overview.md)

| | Block | Component |
| :--- | :--- | :--- |
| Holds | Settings, data, and which components it uses | The look and how it acts |
| Script in the browser | None | Its own, when it needs one |
| Design | Arranges components and sets tokens | Reads tokens, so every theme styles it |
| Made by | Morpheme and apps | Morpheme and apps |

The button a block shows is the button component, and the dialog it opens is the dialog component: a block never makes its own. See [Build from components](blocks.md#build-from-components).

## The layers

| Layer | What it is | Who changes it |
| :--- | :--- | :--- |
| Tokens | The `--mo-` values that give every component its color, shape, type, and motion. See [Design tokens](../foundations/design-tokens.md) | A theme, an app's block for its own elements, and a site's own `tokenValues` |
| Components | The code for one part of a page, with its look and how it acts, like the card, the button, and the navigation rail. Morpheme's own follow Material 3 | Morpheme and apps build them. A theme, an app, and a site read Morpheme's and never edit them. See [Components from an app](../apps/components.md#components-from-an-app) |
| Behaviors | Morpheme's own code for one way a component acts, like selecting, dragging to reorder, editing in place, the ripple, and the focus ring. A behavior has no look of its own. See [Behaviors](#behaviors) | Morpheme only. A theme, an app, and a site read them and never edit them |
| Blocks | What a writer places: a block holds data, and it shows that data with components. See [Blocks](blocks.md) | Morpheme and apps build them |
| Placement | Where a block goes: in a page, a layout, a template, the header, the footer, or the supporting pane | An editor, a theme through its layouts and templates, and an app through the layouts and templates it ships |

- **Down only:** a theme sets tokens and knows no block. A component knows no block either. A block uses components and sets tokens on its own class, and it never reaches into a component's own rules
- **Components stay the same everywhere:** the same card looks the same wherever a block puts it, and the same in every theme except for the tokens
- **Blocks and components are open:** a developer or an AI builds a new block from the components there are, and adds a component when none fits. Every theme then styles both, with no work from their author
- **One block, several components:** a card block uses the card, the media, and the buttons. A block names the components it uses, and a component never needs to know which block uses it
- **Interaction is a behavior:** drag and drop, selecting, and editing in place are behaviors, so a block on a site can use them like any other part of the system
- **Editor tools are the same system:** the canvas, cropping, the color picker, and the selection bar are components and blocks like any other, with no code path of their own. A component or block that only the editor uses lives in the backend folder and carries a backend marker, and nothing from there ever ships to a site. Shared components and blocks stay in the shared folders
- **Reuse first:** because every component and block is in one system, a new part starts from the ones that exist, and there is no separate place to invent one
- **The editor is built the same way:** a block looks and behaves the same on the site and in the editor, because both draw it with the same components

## What each layer may do

| Layer | May | May not |
| :--- | :--- | :--- |
| A theme | Fill tokens. Ship layouts and templates that place blocks | Write a color, duration, or easing of its own. Name an app. Change a component's rules |
| A component | Read tokens. Take its data from a block, and from its own app. Attach behaviors | Know a block, a theme, or another app. Place itself on a page |
| A behavior | Act on the component that attaches it. Take its look from Material 3's states | Draw anything of its own. Know a block |
| A block | Arrange components. Set tokens on its own class. Name the layouts it may go on | Have a script. Make its own button, field, dialog, or table. Copy or change the inside of a component. Import another block. Set a token on `:root`, `html`, or `body`. Hard-code a design value |
| An editor screen | Place blocks in a layout, and fill them with data | Have CSS or a class of its own. Set the space between its parts |
| Placement | Put any block where its layouts allow, and save the result as a template | Place a component that no block wraps |

The build and its checks enforce the block's side of this. They scope a block's CSS to the block, and refuse hard-coded design values, a rule on `:root`, `html`, or `body`, a script, a control of the block's own, a rule on the inside of a component, an import of another block, and an SVG of the block's own. See [Override a token for a block](../apps/components.md#override-a-token-for-a-block).

## Behaviors

A behavior is one way a component acts, kept in its own code so that any component can use it. Selecting, dragging to reorder, editing in place, opening an entry in a detail view (a [card](../components/card/data.md#detail-view) does), the ripple, and the focus ring are behaviors. A behavior has no look of its own: a component attaches it, and what it shows comes from Material 3's states, like hovered, focused, pressed, and dragged.

- **Own code unit:** each behavior has its own folder and its own docs page
- **Attached by components:** a component names the behaviors it uses, and the same behavior works on a card, a list row, or a table row
- **Switched on per block:** a block's settings turn a behavior on or off, like letting a person reorder the entries of a list
- **Tokens, not styles:** a behavior reads the same tokens as the component it acts on, so every theme styles it

## The page frame

A theme draws one thing without a block: the page frame, which is the [scaffold](../foundations/layout/scaffold/overview.md) with its bars, rails, and panes. The frame has areas, and what fills each area is blocks:

| Area | Filled with |
| :--- | :--- |
| The page's content | The page's `text` and its `::block` lines |
| The header | App bars, and in their areas the blocks that name the header, like Site title, Tabs, Buttons, and Search. See [Where a block may go](blocks.md#where-a-block-may-go) |
| The footer | Blocks in the footer's `text` |
| The supporting pane | Blocks |
| Anything else a site shows, like a floating action button, a banner, or a dialog | A block, placed by an editor, a layout, a template, or an app |

The frame isn't a block. A theme can arrange its areas differently at each breakpoint, and it adds no component to them that a block doesn't hold.

## Screens in the editor

An editor screen is built the same way as a site's page: a layout, and blocks in it. No screen picks and chooses components by hand, and no screen is left out.

- **No CSS on a screen:** a screen has no CSS and no class of its own. The look comes from its components, and the space between the parts comes from the layout
- **When something is missing:** use a component or a token that exists, then add what's missing to a component, and make a new component last
- **The build checks it:** it fails when a screen names a class or a style of its own

| Part | What it is |
| :--- | :--- |
| Layout | One of Material 3's [canonical layouts](../foundations/layout/canonical-examples/overview.md): [list-detail](../foundations/layout/canonical-examples/list-detail.md), [supporting pane](../foundations/layout/canonical-examples/supporting-pane.md), or [feed](../foundations/layout/canonical-examples/feed.md), or a settings layout for a page of fields |
| Blocks | The lists, forms, tables, and fields of the screen, placed in the layout's panes |
| Data | The screen's own code, or an app, fills each block with its data, like the entries of a list |

A block that only the editor uses, like the canvas or the color picker, needs only a name and a description of its data. Its settings and its placement controls are added only for blocks that people place on a page.

An app adds to the editor through the same parts:

| An app adds | How |
| :--- | :--- |
| A content type | Declared by the app. The editor shows its list, its item layout, and its form without any screen code. See [Content types from apps](../apps/content-types.md) |
| A settings page | The app declares its `settings` as a schema of fields, and Morpheme renders the page. The app writes no screen. See [app.json](../apps/app-json.md) |
| A widget | A block for the start screen, which the app fills with its data |
| A screen | A layout of blocks that the app fills |

## Costs and guards

One system for sites and the editor means more small parts and one more layer between a screen and its components. Three rules keep that cheap and safe:

- **A block is a pattern for a person:** a block exists to give a writer or an editor one clear way to do something, like a certain header or cards that simplify a list. It is never a technical split of code. Keep the code small in the components, and keep each block to one pattern, so a block never grows into a mega-block with a long list of settings
- **One recognisable thing:** the test for a block is that people meet it as one thing they recognise. One search-and-filter block, reused on every list screen in the editor, passes it. Two screens that each draw their own search row fail it
- **Load only what a screen shows:** each block loads as its own chunk, only when a screen shows it. The build fails when a screen's first load grows past its budget, so the editor stays fast as blocks are added
- **Nothing backend ships to a site:** two locks that don't depend on each other keep it that way. The folder lock: site code never imports from the backend folder, and sites build from their own bundle. The marker lock: each backend component and block says in its own definition that it is for the backend only. Moving a part by hand therefore breaks a check, and the person who moves it must change the guard too
- **The build checks both, and that they match:** it fails when site code imports from the backend folder, when a part marked backend is outside the backend folder, and when a part without the marker is inside it

## Build on the layers

1. Read the component's Code tab for how to use it and its tokens, like the [card](../components/card/code.md)
2. Build the block from the component, and store its data as an `ItemList`. See [Build from components](blocks.md#build-from-components)
3. Change a token for your block only, on its own class. See [Override a token for a block](../apps/components.md#override-a-token-for-a-block)
4. Name the layouts the block may go on. See [Where a block may go](blocks.md#where-a-block-may-go)
5. Let people place it: in the editor, in a [template](templates.md) your app or theme ships, or in a [layout](../data/pages-and-posts.md#layouts)

If a block needs a value of its own, like the space between its parts, define a token of its own and point it at a system or reference token. If a component lacks something, don't work around it in the block: [add a component](../apps/components.md#components-from-an-app) to your app.

## Read more

- [Blocks](blocks.md), for how a block is stored and which components it can use
- [Templates](templates.md), for placing blocks you reuse, and [Layouts](../data/pages-and-posts.md#layouts), for placing blocks on every page of one kind
- [Apps](../apps/overview.md), for what an app adds and how it changes tokens for its blocks
- [Themes](themes.md), for what a theme changes
- [Design tokens](../foundations/design-tokens.md), for how each token is named
- [Scaffold](../foundations/layout/scaffold/overview.md), for the page frame
- [Design tokens in Material 3](https://m3.material.io/foundations/design-tokens/overview), for the same split between tokens and components
- [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/) by Brad Frost, for building larger parts from small ones
- [Open–closed principle](https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle), for code that is open to building on and closed to changing

## What's missing

- A docs page for each behavior, and which behaviors Material 3 already defines, like the ripple and the focus ring
- A floating action button block, with the layouts it may go on and the component it uses
- The name of the backend folder and of the backend marker, and the page budget for a screen's first load
- The settings layout: its panes, and which field types a settings schema may use
- Which blocks an editor screen uses for lists, forms, and tables, and how a block's data reaches it from a screen's code

## Open questions

None.
