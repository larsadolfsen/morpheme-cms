# Blocks

A block is one thing a writer places on a page, built from components, with its own data and settings, and you make a new one in an app

An `events/agenda` block with 2 entries, as JSON in the `data` column of its [row](../data/overview.md#rows):

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "blockType": "events/agenda",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Event",
        "name": "Open house",
        "startDate": "2027-03-05",
        "url": "/open-house/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "item": {
        "@type": "Event",
        "name": "Spring market",
        "startDate": "2027-04-17"
      }
    }
  ]
}
```

## Overview

- A new block comes in an [app](../apps/overview.md). A [theme](themes.md) adds no blocks and changes only the design
- A block is one pattern that people recognise as one thing, never a technical split of code. See [Layers](layers.md)
- It's built from [components](layers.md#block-component-and-app), and never makes its own button or field
- It has no script: what acts in the browser is a component
- It takes its design from `--mo-` tokens, so every theme styles it
- It stores schema.org data in the shared data model, so other blocks, apps, and assistants read it too
- It never writes to a database. The gateway's storage contract saves it

## Build from components

A block says what to show, and components do the work. Every control a person presses or types in, and every part that moves or reacts, comes from a component, Morpheme's or your app's. A button is the [button](../components/button/overview.md) component, never one you design yourself:

```tsx
import Button from '@theme/ui/Button';

export default function SignUp({ view }: { view: { url: string } }) {
  return <Button href={view.url}>Sign up</Button>;
}
```

- **No controls of your own:** never write your own button, field, form, dialog, or table. Use the component, like [button](../components/button/overview.md), [text field](../components/text-field/overview.md), [form](../components/form/overview.md), [dialog](../components/dialog/overview.md), or [table](../components/table/overview.md)
- **Arrange, don't redraw:** your CSS places components and styles your own elements. It never changes the inside of a component. To change how one looks in your block, set its [token](#style-the-block)
- **No script:** opening, sliding, selecting, and sending happen in the component, so they work the same in every block
- **No SVG of your own:** name the icon, like `<Svg name="event" />` with `Svg` from `@morphemecms/cms/src/icon`, and the [icon](../styles/icons.md) component cleans it and draws it. The build fails on an SVG in a block's code or folder, and names the file
- **No other blocks:** a block never imports another block's code. Two blocks that need the same part use the same component
- **Something missing:** when no component does what you need, add one to your app. See [Components from an app](../apps/components.md#components-from-an-app)

## Name your block

A block's name is its app's folder name and its own, like `events/agenda`. The block stores it in `blockType`, and the storage gateway saves that name with the block's data.

- **No clashes:** two apps can each have an `agenda` block, and no app replaces another app's block or one of Morpheme's
- **Stored, not published:** `blockType` is Morpheme's own field and isn't part of the page's JSON-LD

## Add the files

A block is a folder in its app, `src/apps/<app>/blocks/<block>/`. Each job has a file with a fixed name, so you know where it is without opening it:

```text
src/apps/events/
├── app.json
├── styles.css
├── check-page.md
└── blocks/
    └── agenda/
        ├── index.tsx
        ├── load.ts
        ├── view.ts
        └── View.tsx
```

| File | Job |
| :--- | :--- |
| `index.tsx` | Holds the settings, and the block's name, icon, and group in the insert menu |
| `load.ts` | Gets the data when the frontend renders the page |
| `view.ts` | Prepares the data for drawing, the same way on the frontend and in the editor |
| `View.tsx` | Draws the block |
| `shared.ts` | Holds the types and values both sides read |
| `logic.mjs`, `logic.test.mjs` | Hold the block's own logic and its tests |

- **Only the jobs it does:** a block with no types or values to share has no `shared.ts`
- **Variants:** `View.tsx` draws every variant and layout, so a variant has no file of its own
- **No other names:** the build fails on any other file name in a block's folder
- **The app:** `app.json` names the app. See [app.json](../apps/app-json.md)

## Kinds of blocks

A block stores what a writer types as [schema.org](https://schema.org) data, with schema.org's names, so the content stays useful when the writer switches to another block or asks an assistant about it.

| Kind | Data | Changes into another block |
| :--- | :--- | :--- |
| Entries | An `ItemList` of `ListItem` entries, stored or read from a `source` | Yes, any Entries block into any other |
| Text | The page's own Markdown in `text`: headings, paragraphs, lists, and simple tables. See [Page text](../data/page-text-and-blocks.md#page-text) | No |
| Special | A schema.org type for its one purpose | No, only its layout |
| Forms | An action, like `CommunicateAction`, with each field a `PropertyValueSpecification` | No |
| Tools | An app's settings. They have no schema.org type, because settings aren't content. The [Cookie list block](blocks/cookie-list/overview.md) has no settings, and is a bare `WebPageElement` | No |

Make your block an Entries block when it shows a list. Only Entries blocks change into one another:

- **Keeps every field:** switching keeps every field of every entry. A field the new block doesn't show comes back when the writer switches back
- **Your name:** `blockType` is left out when the writer switches to another block, and set again when they pick yours
- **Special, forms, and tools:** they follow their own data and never change into another block. Tools aren't published as JSON-LD

## An entries block

| Field | Value |
| :--- | :--- |
| `itemListElement` | The entries, in order |
| `blockType` | Your block's name, like `events/agenda`. See [Name your block](#name-your-block) |
| `componentType` | The Material 3 component and variant closest to what your block shows. See [Components](#components) |
| `columnSpan` | How many grid columns each entry is wide |
| `breakpoints` | Changes from `medium` (8 columns) or `large` (12 columns) upward, like another `componentType` in a wider block. A block counts the grid columns it covers, not the window's width. See [Window and columns](../foundations/layout/breakpoints/overview.md#window-and-columns) |
| `url` | A path to a page with all the entries |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `entryMode` | Which entries the block reads: `static`, its own `itemListElement`, or `dynamic`, the `source`. Without it, `static`. See [Make a block dynamic](#make-a-block-dynamic) |
| `source` | Where the frontend reads the entries from, like `/events/`, when `entryMode` is `dynamic` |
| `numberOfItems` | How many entries the frontend reads from the `source` |

A block stores no heading or intro of its own. The writer types them as the page's own text, right above the block, and the frontend names the list for screen readers from that heading with `aria-labelledby`.

## Entries

Every entry is a `ListItem` with two parts: the `ListItem` says how the entry looks in the list, and its `item` says what the content is.

| Part | Fields |
| :--- | :--- |
| `ListItem` | `position`, `icon`, `containerColor`, `iconColor`, `divider` |
| `item` | `@type`, `name`, `disambiguatingDescription`, `description`, `url`, `image`, `video`, `offers`, `potentialAction` |

- **Image:** a reference to its media record, like `{ "@id": "m3q7z", "description": "A slice of vegan lasagne" }`. The record holds the file, and the reference the alt text of this use in `description`. Whether an image only decorates is its `decorative` setting, never an empty `description`
- **Page or post:** an entry about one holds only the page's `@id` in its `item`, so it always shows the page as it is now
- **Type:** `item` has the most specific schema.org type the content is, like `Product`, `Event`, `Question`, or `HowToStep`, and `Thing` when there's none. The type says what the content is, never how it looks

Every block reads these same fields, and keeps the ones it doesn't show. The [data model](../data/entries-and-item-types.md#entries) describes each one.

## Components

`componentType` is a component's name for the variant, written like a schema.org type name, like `StandardList` or `FilledCard`. Every entries block sets one, yours too, so it can change into another block without losing data. [Data model](../data/page-text-and-blocks.md#components) lists each value.

## Write the code

The settings, the loader, and the view all use the names the block stores, so there is one set of names from the form to the page.

1. In `index.tsx`, name each field after the property it edits:

```tsx
import { defineBlock } from '@morphemecms/cms/src/blocks';
import { materialIcon } from '@morphemecms/cms/src/icon';

export default defineBlock({
  group: 'lists',
  label: 'Agenda',
  hint: 'Events with their dates',
  icon: materialIcon('event'),
  componentType: 'StandardList',
  itemType: 'Event',
  fields: [
    {
      name: 'itemListElement',
      label: 'Events',
      singular: 'Event',
      type: 'list',
      required: true,
      fields: [
        {
          name: 'item',
          label: 'Event',
          type: 'object',
          fields: [
            { name: 'name', label: 'Name', type: 'string', required: true },
            { name: 'startDate', label: 'Date', type: 'date' },
            { name: 'url', label: 'Link', type: 'string' },
          ],
        },
      ],
    },
  ],
});
```

An entries block names its `componentType`. `itemType` is the schema.org type of a new entry's `item`, like `Event`. Without it, a new item is a `Thing`. A stored entry keeps its own type.

A field's `type` is one of these:

| `type` | The writer fills in |
| :--- | :--- |
| `string`, `text`, `markdown` | One line, several lines, or formatted text |
| `number`, `date`, `datetime` | A number, a date, or a date with a time |
| `boolean` | On or off |
| `select` | One of the field's `options` |
| `image` | A file from the media library |
| `relation` | A reference to another document |
| `object` | A group of `fields` |
| `list` | Any number of entries, each with the same `fields` |

2. In `view.ts`, turn the stored `ItemList` into what the view draws:

```ts
import type { ViewOf } from '@morphemecms/cms/src/standard/view';

export type AgendaView = {
  events: { name: string; startDate?: string; url?: string }[];
};

export const agendaOf = (block: Record<string, any>): AgendaView => ({
  events: (block.itemListElement ?? [])
    .map((entry: any) => entry.item)
    .filter((event: any) => event?.name),
});

export const viewOf: ViewOf<AgendaView> = agendaOf;
```

3. In `load.ts`, give the frontend the same view. The block arrives as it's stored, with every [reference filled in](../data/reading-and-saving.md#reading):

```ts
import type { Load } from '@morphemecms/cms/src/standard/view';
import { agendaOf, type AgendaView } from './view';

export const load: Load<AgendaView> = async (block) => agendaOf(block);
```

4. In `View.tsx`, build the block from components:

```tsx
import List, { ListItem } from '@theme/ui/List';
import { useInText } from '@morphemecms/cms/src/standard/view';
import type { AgendaView } from './view';
import '../../styles.css';

export default function Agenda({ view }: { view: AgendaView }) {
  return (
    <List className={useInText('agenda')}>
      {view.events.map((event, i) => (
        <ListItem
          key={i}
          href={event.url}
          headline={event.name}
          supporting={event.startDate}
        />
      ))}
    </List>
  );
}
```

## Style the block

A block takes its look from the components it's built from, so often it needs no CSS. When it does:

1. Give your own elements plain class names, like `agenda` and `agenda__date`. The build scopes them to your app, and only Morpheme's classes start with `mo-`
2. Take every design value from a `--mo-` token. The build refuses hard-coded colors, type, spacing, corner radii, elevations, durations, and easing
3. Set a component's token on your block's own class, never on `:root`, `html`, or `body`
4. Don't copy a component's CSS into your block, or style what's inside a component

In `src/apps/events/styles.css`, which `View.tsx` imports:

```css
.agenda {
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-tertiary);
}
```

[Override a token for a block](../apps/components.md#override-a-token-for-a-block) has the full rules.

## Save the block

Your block has no code that saves. The editor and the MCP server save it with the page through the [gateway's storage contract](../data/reading-and-saving.md#saving), and the frontend reads it through the live loader. A block never writes to the database or queries it itself.

## Make a block dynamic

Dynamic isn't a block of its own. It's a setting that every block that shows shared data has, and the writer chooses it in the block's settings. A dynamic block is filled from data, not from typed entries. The frontend reads the data when it renders the page, so the block is always current: the three next events, the products of a collection, a table of contents. Turning it on sets the block's `entryMode` to `dynamic`, so it reads its `source`, which gives its entries from a content type, like an app's events or recipes, or from one of its [collections](../data/pages-and-posts.md#collections-categories-and-tags). A block that shows 3 events, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "blockType": "events/agenda",
  "componentType": "StandardList",
  "entryMode": "dynamic",
  "source": "/events/",
  "numberOfItems": 3
}
```

The same block showing only the events tagged `music`:

```json
{
  "@type": "ItemList",
  "blockType": "events/agenda",
  "componentType": "StandardList",
  "entryMode": "dynamic",
  "source": "/events/",
  "filter": { "match": "all", "rules": [{ "field": "keywords", "comparison": "contains", "value": "music" }] },
  "numberOfItems": 3
}
```

Your loader needs no extra code: it gets the entries the `source` gives, in the same `itemListElement`.

- **By type:** `source` names the content type, like `/events/`, so the block shows the entries of that type and no other
- **By tag:** a `filter` rule on `keywords` with the comparison `contains` keeps the entries that have the tag. Rules on other fields and `match: any` work the same way, because every list, collection page and dynamic block [filters alike](../gateway/storage.md)
- **One setting for every such block:** the settings of every entries block show the same three choices, **Content type**, **Tag** and **How many**, so no block has a dynamic setting of its own. The [Tabs block](blocks/tabs/overview.md) can show a [saved menu](#what-a-block-reads) instead
- **One active:** a block stores its `itemListElement` and its `source`, `filter` and `numberOfItems` together, and `entryMode` says which it reads. Exactly one is active, so switching between Static and Dynamic loses nothing
- **Same blocks:** it switches to any other Entries block, just like a block with stored entries
- **Only what it shows:** the frontend reads only the fields a list shows from the entries' rows, with SQL
- **A setting, not a kind:** the block keeps its `componentType` and its place, and switching to Static brings back the entries it stored. See [Never silent](../data/page-text-and-blocks.md#make-a-block-dynamic)
- **Other shared data:** a block that isn't an entries block but shows shared data has the same setting. When `entryMode` is `dynamic`, its `source` names the document it reads its fields from, and every field the document doesn't have stays as the block stores it. See [What a block reads](#what-a-block-reads)
- **In a template:** a dynamic block in a [template](templates.md) reads from the page that shows it, so one template works on every page

### Sources that read the page or the site

A `source` that starts with `page:` reads from the page the block is on, so one block works on every page of a layout. One that starts with `site:` reads the site's own data:

| `source` | Entries |
| :--- | :--- |
| `page:headings` | The page's `h2` and `h3` headings, each a `ListItem` with its text as `name` and a link to the heading as `url`. See [Table of contents](../data/pages-and-posts.md#table-of-contents) |
| `page:related` | The items that share a tag or collection with this page's item, never the item itself, with the most shared first and the newest first among equals |
| `site:sameAs` | The business's `sameAs` profiles, each a `ListItem` with the network's name as `name`, taken from the address, and the profile as `url` |
| `site:media` | The images and videos of the site's media records, each a `ListItem` that refers to its file. A `filter` on `keywords` shows the files with a tag, so a block of every photo tagged `team` stays current. See [Media providers](../gateway/media.md#media-providers) |
| `site:cookies` | Every cookie in the site's [cookie list](../data/cookie-list.md): the ones installed apps list in their `cookies`, plus the ones you or a scanner added. Each is a `ListItem` with its `name`, and `additionalProperty` for who sets it, what for, how long it lasts, and its category |
| `page:comments` | The published `Comment` items whose `about` is this page's item, oldest first |

A block whose `page:` or `site:` source gives no entries shows nothing, not even its heading.

### What a block reads

A `source` is a content type's address, a `page:` or `site:` name, or one document's `@id`, like `{ "@id": "m4c9" }` for a media record or a form. Morpheme's choice: schema.org has no field for it. A source with one document gives a block with one entry. A menu is the exception: it gives one entry for each of its items:

| Source | Fields the block takes |
| :--- | :--- |
| A content type, a collection, or one item's `@id` | Each entry's own fields, as in [Entries](#entries) |
| A media record | `contentUrl`, or `embedUrl` for a video on YouTube or Vimeo, `name` as the caption, `description` as the alt text, and `creditText`. See [Media](media.md) |
| A [menu](../data/globals.md), like `{ "@id": "k7d2" }` | One entry for each item, with its `name`, address when it has one, `icon`, and `opensInNewTab`. A block takes the top level or every level. The [Tabs](blocks/tabs/overview.md) block shows a menu as tabs |
| A form, a `CommunicateAction` | Its fields with their `valueOptions` and labels, and the text shown after sending |

A text block has no fields, so it has no Dynamic setting. A block that keeps only an app's settings, which aren't shared data, has no Dynamic setting and never changes into another block.

## Where a block may go

Each block names the layouts it may be placed on, and a layout can require a block. A [template](templates.md) may hold only blocks that may go on the page that shows it. For example, an events app names these:

| Block | May go on | Required on |
| :--- | :--- | :--- |
| `events/agenda` | Every page and layout | |
| `events/signup` | The event's item layout | The event's item layout |

- **No list:** a block that names no layout may go on every page, except a [promotion block](#promotion-blocks), which goes on none
- **Insert menu:** offers only the blocks that may go on the layout the writer edits, each in its `group`: `cards`, `lists`, `buttons`, `media`, `content`, or `developer`
- **Header:** only the blocks that name the header may go there, each in the areas of an [app bar](../components/app-bar/overview.md#blocks) that it names
- **Required:** the editor never removes a required block, so a writer can change everything around a sign-up form without breaking it
- **Templates:** the insert menu offers a template only where every block in it may go

### Promotion blocks

A [promotion](../data/globals.md#promotions) is a block too, but nobody places it on a page. A person picks it as a new promotion and chooses its pages. The block says so in `index.tsx`, and names the blocks it takes:

| Setting | Holds |
| :--- | :--- |
| `promotion` | `true` makes the block a promotion. Only these blocks are offered as a new promotion, and the insert menu never offers them |
| `allowedBlocks` | The blocks a person may put inside it, like `['form', 'text', 'media']`. An app's block has its full name, like `events/signup`, and `text` is Markdown text. Without it, none |
| `requiredBlocks` | The blocks in `allowedBlocks` it can't be without, like `['form']` |
| `allowedFormFields` | The only fields a person may have in its form, each by its [`valueName`](../components/form/data.md#block-and-fields), like `['email', 'consent', 'name']`. With the same fields as `requiredFormFields`, nobody can add one. Without it, any field |
| `requiredFormFields` | The fields its form can't be without, each by its `valueName`, like `['email', 'consent']` |

- **The promotion decides:** elsewhere a block names where it may go. Here the promotion names the blocks it takes, so a new block goes in only when the promotion's developer adds it to the list
- **Locked:** a promotion without `allowedBlocks`, like a booking sheet, takes no blocks. Only its own settings change
- **Checked:** a save refuses a block that isn't allowed, and a promotion without a required one
- **Form fields:** a person chooses which fields the form shows, from `allowedFormFields` when the block has it. One in `requiredFormFields` stays in the form, keeps its `valueName`, and has `valueRequired` set to `true`, so your app always gets the answer. Its label and its place in the form can change. A save refuses a form without it, or with a field that isn't allowed
- **One level:** a block inside a promotion places no blocks of its own, as in an [app bar](../components/app-bar/data.md#app-bar)
- **No design settings inside:** a block inside a promotion follows the theme, so its design settings don't apply there
- **Few settings:** the design follows the theme, so give the block fields for what a person needs to change, like the headline, the form fields that show, or the background color. The rest of the look comes from the components and their tokens
- **Common rules:** Morpheme handles which pages a promotion shows on, its start and end, when it opens, and hiding while the visitor scrolls, the same for every promotion block. See [What Morpheme does](../apps/promotions.md#what-morpheme-does)

See [Promotions from an app](../apps/promotions.md) for an example.

## Check the block

1. Add the block to the app's `check-page.md`, a test page that the checks draw
2. Run `npm run check`. It refuses a block with a script, a control of its own, a rule on the inside of a component, an import of another block, or an SVG of its own. The same checks run when the site deploys and when you publish a version to the Appstore

A block's code runs without a sandbox, so the Appstore takes blocks only from first-party publishers. See [Places and access](../apps/permissions.md#places-and-access).

## Read more

- [Apps](../apps/overview.md), for the app your block comes in and what else it can add
- [Layers](layers.md), for how tokens, components, blocks, and placement fit together
- [Data model](../data/overview.md), for every field of a block and an entry, and the item types
- [Data](../data/overview.md), for how each block is stored as a row and how a frontend reads it
- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Templates](templates.md), for blocks a writer saves once and reuses on many pages
- [Promotions from an app](../apps/promotions.md), for a block that promotes the site across its pages
- [ItemList](https://schema.org/ItemList), [ListItem](https://schema.org/ListItem), and [Event](https://schema.org/Event) on schema.org, for the types behind the example

## What's missing

- What `shared.ts` exports, and how `check-page.md` places a block
- How a block's settings name the layouts it may go on or is required on
- The names `allowedBlocks` uses for Morpheme's own blocks
- How a promotion block's `fields` offer the background color
- Which field a dynamic block sorts by. `itemListOrder` says only ascending or descending

## Open questions

- Does a dynamic block without `itemListOrder` show the newest entries first?
