# Decisions

Morpheme follows schema.org for data, Material 3 for everything a person sees, and Google's Modern Web Guidance for code, and this page lists the decisions that apply them

A `FilledCard` block with 1 entry, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b1f3",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge."
      }
    }
  ]
}
```

## Sources

| Area | Source |
| :--- | :--- |
| Data: content, component data and stored fields | [schema.org](https://schema.org) |
| CSS and what a person sees | [Material 3](https://m3.material.io) |
| Code: HTML, CSS and client-side JavaScript | Google's Modern Web Guidance |
| Voice and tone of these pages | [Material 3](https://m3.material.io), with the [Google developer documentation style guide](https://developers.google.com/style) for grammar, code formatting and links |

## What these pages describe

- Every Material 3 component, style and layout, and how Morpheme implements each one.
- The data model as schema.org describes it.
- Morpheme as it should be, never the code as it is today. No page says what the code does now.
- Each page ends with What's missing, what the page doesn't specify yet, and Open questions, what isn't decided yet.
- Only features that Material 3 or Morpheme has, and nothing invented. There's no Expressive list page, because Material 3 doesn't offer the Expressive list on the web.
- Price cards and testimonials aren't Material 3 components. Each becomes an app, so the CMS has no pages for them.
- There's no notice of its own. A message at the top, like a day you're closed, is a Notification, a promotion block that a [banner](../docs/components/banner/overview.md) shows.
- Material 3 has no footer and no banner. Morpheme's own Footer and Banner are built only from Material 3 parts.
- Material 3 has no expandable list, data table, or steps. `StandardExpandableList`, `SegmentedExpandableList`, `DataTable`, and `Steps` are Morpheme's own names.
- Every Material 3 component that the site or the editor draws has a page under Components. Segmented buttons don't, because the theme doesn't build them: Material 3 Expressive no longer recommends them and points to the connected button group instead.
- Promotions show across the site too, so they're stored as globals. The editor lists them under Content.
- The base theme shows a site's main menu on a narrow screen as a modal expanded navigation rail, as Material 3 Expressive recommends instead of the navigation drawer.
- The editor uses the navigation rail on medium and wide screens, and the modal expanded rail on a narrow one. The base theme and the editor don't use the navigation bar, and any other theme can.
- Morpheme has no navigation drawer. Material 3 Expressive replaces it with the expanded navigation rail, so the base theme doesn't draw it. Two blocks are built on the one Nav Rail component: the navigation rail (`NavigationRail`, collapsed) and the navigation sidebar (`NavigationSidebar`, expanded). Either can go anywhere a block goes. The site's main menu uses the navigation sidebar. The editor's main menu uses the navigation rail.
- In Material 3, a grid is a layout, not a component, so it's described under layouts.
- Each component's page has four tabs, each its own file: Overview, Data, Code, and Accessibility. They follow m3.material.io's tabs, with Data and Code in place of its Specs and Guidelines, because morpheme.dev is a developer guide.
- The Tabs block shows pages you pick, a content type, or a saved menu, as primary or secondary tabs. There's no separate Menu block.
- A page's divider is `---` in its text, drawn as Material 3's divider.
- A table is either a simple Markdown table in a page's text, or a data table block whose rows are entries.
- Material 3 has no form. `Form` is Morpheme's own block, built from the text field, checkbox, radio button, switch, slider, date picker, and time picker.
- There's no Search block yet. When the header gets its own editor, a Search block goes in the header.

## Data model

- Every block is a list of data: a schema.org `ItemList`, with its items in `itemListElement`.
- An item is a `ListItem`, or a more specific schema.org type when its content is one, for example `Question` for a question with its answer, `HowToStep` for a step or `Product` for something for sale. The type follows what the content is, never the component that shows it.
- `componentType` says which Material 3 component and variant shows the block. Its value is Material 3's name for the variant, written as a schema.org type name: `FilledCard`, `OutlinedCard`, `HeroCarousel`, `SegmentedList`.
- Changing `componentType` never changes or drops data.
- The CMS has pages. Everything else with fields of its own, like products, recipes, or events, is a content type from an app: all the items of one schema.org type from Morpheme's catalog of definitions, so each type has one shape on every site. An app names the content types it needs in `contentTypes`; an owner installs their own with the paid Content types app. As in e-commerce, a collection is a group with its own `CollectionPage`, by hand or by a `filter`, a category is an item's one place in a tree in `category`, and a tag is a word in `keywords`. An entries block that reads a content type or a collection is a dynamic list. A block's own stored entries stay free.
- Every page is editable. A layout is a page built from blocks: page, post, and the blog's collection page are built in, each content type with a `path` adds an item layout and a collection page, and an app adds the pages it needs once, like a checkout. A layout is a `WebPage` row with `layoutFor`, with no address or JSON-LD of its own; publishing it changes every page that uses it. A type can have several layouts, one the default, and an item picks one with `layout`. In the editor, each content type from an app, Blog included, has its own top-level menu, with its items, Layouts, Collections, and Categories when its type has them, and editing one needs the `globals` permission. Each block names the layouts it may go on and those it's required on.
- There's no photo grid component. Images go in the layout grid as cards that show only their media, with `columnSpan`. A block on the grid offers filter chips of its entries' tags, which narrow the block on the same page. Tags have no pages. Every filter, filter chips and a collection's filter alike, can use tags and categories. A block's `filterBy`, `keywords` or `category`, turns on its filter chips.
- A page has at most one draft, one publish time, and one unpublish time. The latest saved draft goes live at the publish time, and the gateway keeps both times as tasks.
- A header is one or more app bars, each a block with `leading`, `center`, and `trailing` texts that place blocks. Nothing limits how many blocks an area takes. The menu button is the site's own; the logo, name, and subtitle are the Site title block. A Buttons block starts as one button, which can be an icon button, and becomes a button group when a second is added. A phone button is an icon button with a `tel:` address. A Buttons block accepts every button kind, `ElevatedButton` included.
- The base theme uses no toolbar: Material 3 uses a toolbar for a page's own actions. A promotion's block sets its `componentType` and says what it needs, so a row of buttons along the bottom of a phone's screen is the promotion block Action bar, in a standard bottom sheet. The toolbar is there for developers, for a page's own actions in an app or a block. A promotion stores when it opens in `openOn` (`time`, `scroll`, `exit`, or `button`) and `openAt` (seconds or percent).
- A radio button field stores its choices in `valueOptions`, each with an `@id` and a `name`, on its `PropertyValueSpecification`; the message stores the pick under `valueName`.
- The mobile menu stores no `componentType`.
- Everything saved has an `@id`, including each item in a list inside a row: actions in `potentialAction`, choices in `valueOptions`, values in `additionalProperty`, and old addresses in `previousUrls`.
- The action button is a promotion block shown as a FAB (`WebPageElement`), and a site can have several: one action is an extended FAB (`SmallExtendedFab`, `MediumExtendedFab`, `LargeExtendedFab`), and 2 to 6 related actions make it a FAB that opens a FAB menu (`FabMenu`). The editor and the docs call the block Action button, and FAB names only the component.
- The menus are built under Globals. A menu item for a page stores it in `about` by `@id`; its label is the page's name unless the writer gives it a `name`. `url` is only for addresses outside the site.
- Sign-in goes through the auth contract (`start`, `finish`, `signOut`), filled in by a sign-in app for each provider. `src/site/config.ts` names the app, like `signIn: 'github'`. Morpheme maps the provider's user ID to a `Person` by `identifier`.
- History never fills the database unnoticed: the storage contract's `usage` reports the database's size and limit. Past 80%, the editor tells the people with the `settings` permission and offers a lower `revisionsKept` that brings it to 50%; nothing is deleted until one of them accepts.
- Git holds the site's code, never its content. A vibe coder can add an app straight to `src/apps/` in git, and it reaches the site through the deploy contract and its checks. Content is backed up by its service and by `morpheme export`.
- The storage contract's `list` takes a collection's `filter`, and its ten operations serve every content type, layout, template, collection, and change set. The MCP tools read and save all of them, within the person's role.
- A template is one or more blocks saved to reuse, replacing the saved block. It's a `CreativeWork` row with `name` and Markdown `text` with `::block{#id}` lines, like a page, and it holds no other template. A page places a copy with a `::template{#id}` line, a `WebPageElement` row with `isBasedOn`, and the copy stays linked. Editing a copy is only here, everywhere, or unlink: only here saves a local override of one part, the text above a block, a block, or the end text, each with `isBasedOn` and listed in the copy's `hasPart`, marked and resettable, while every other part still follows the template; everywhere edits the template; unlink writes the parts into the page. Making a template or changing it everywhere needs `globals`. A layout is what was called a page template: a page built once for every page of one kind. Dynamic is a setting that every block has, chosen in the block's settings, not a block of its own: the site fills the block from a data source, like the latest posts or products.
- Apps, and by the same model themes, can ship templates in `templates/`. The site gets them on install as ordinary templates, an update never overwrites them, and Morpheme's own apps use the same folder with no extra permission. Lars (2026-12-18, replaces "an app in use can't be removed"): removing anything archives it. Links must be handled before archiving, and the archive dialog lists every link and use, with a click opening the editor on that item. Uses (an app's blocks on pages, template copies) are marked archived and skipped, and restoring removes the marks. The archive deletes after 30 days (`archiveKeptDays`, per site, 0 for never), and a manual delete confirms and lists every place. An app's template with no copies is archived with the app.
- The CMS has pages. Posts come from the Blog app. Core is what other apps build on: files and media records, forms and messages, content types, layouts, templates, collections and tags, filtering by tag and category, the cookie list and consent (a cookie scanner is an app), search, the sitemap, and redirects from `previousUrls`. Core can't be removed. Everything else is an app, and every app can be removed. Every new site has four preinstalled apps, each with a page in `docs/apps/`: Blog, Redirects, Link checker, and Cookie banner. A form's file upload is an app; its files go to the site's files as private media, deleted with their message.
- Apps are small: one app, one job, named in `job` from Morpheme's list of jobs, which says whether a job takes one active app, like a checkout, or several, like payment methods. Apps work together through shared content types, name a hard need in `requires`, and a bundle installs each app on its own.
- An `item` takes the most specific schema.org type its content is, and `Thing` when no other type fits.
- Everything in the database has an `@id` that never changes. A reference is an object with only the `@id`, like `{ "@id": "m3q7z" }`, never a name or a path, so renaming a page never breaks it.
- The variant stored as an empty value is called outlined in `componentType`, for example `OutlinedCard`.
- A variant can have its own component in the code because people use it differently, for example the standard list and the segmented list. It is still a variant of the same component, with one value of `componentType` and one page.
- The schema.org JSON-LD a site publishes leaves out `componentType`, because it says how the block looks, not what the content is.

## Deviations from schema.org

- `additionalProperty` holds a field a type doesn't have, on every type, including types schema.org doesn't list it on, like `Thing`, `Message`, and `Recipe`. It's one recorded deviation.

schema.org has no term for how content looks or how the editor treats it, so Morpheme adds fields of its own, named in schema.org's pattern, like `componentType` and `icon`. The full list is in [Deviations from schema.org](../docs/data/schema-org-differences.md#deviations-from-schemaorg).

## Storage

- Morpheme must be a true alternative to WordPress, for small and large sites alike.
- Morpheme runs on more clouds than Cloudflare, like Firebase, Azure, and AWS.
- Pages are cached first: a page is drawn on its first visit and kept, and publishing clears only the kept pages it changes, so a change shows within seconds without a rebuild. Built HTML comes later, as a setting of the Cloudflare host app. GitHub can only build HTML.
- A page's text is Markdown, in schema.org's `text`. Each block is a document of its own, and the text places it on a line of its own as `::block{#b4m9}`, by its `@id`.
- A block belongs to the page that places it, and is archived with the page. When a save leaves out a block's line, that block is archived too. Anything that shows on every page is a global.
- Morpheme has its own accounts and roles. A proven provider handles sign-in, never Morpheme's own passwords.
- What visitors create, like the cookie banner's consent log, is stored in a database.
- A sent form is a private `Message` row, which only signed-in people with the right role can read. It's left out of exports and backups unless the site owner asks.
- Morpheme doesn't encrypt messages. The service encrypts its data at rest, and the gateway's storage contract decides who may read a message.
- The site setting `messagesKeptDays` sets how long messages are kept, and the editor can delete a single message for good, for GDPR.
- Morpheme sends no email. An SMTP app sends each new message by email.
- A site's content is one SQLite database: D1 on Cloudflare, a `.sqlite` file on a server or a developer's computer, and Turso on AWS, Azure, and Firebase. Each page, post, and block is a row, with the same fields as in the data model.
- Images and videos live in the host's file storage, like R2 or S3, never in the database. The database holds their address, size, and alt text.
- The site doesn't depend on where its content is stored. Each site has one gateway, and a provider app for each service, like D1, a SQLite file, Turso, R2, or S3, fills in its storage or media contract. That app is the only code that knows about its service, and Morpheme keeps none of it.
- A site chooses a service for its content and one for its media, independently, like Turso for content and S3 for media.
- The gateway reads, saves, lists, and deletes entries, and uploads, deletes, and lists media. It returns each media file as an address that the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside the gateway's media contract.
- The site, themes, and apps read content through Astro's live content collections, with `getLiveCollection()` and `getLiveEntry()`. One live loader serves every service, through the gateway's storage contract.
- The gateway's storage contract handles every read and every save of content and media, wherever the site is hosted. Nothing reaches a service directly.
- The gateway's storage contract returns each document as it's stored, minus what the reader may not see. The live loader fills in references from the rows they point to, so themes and apps never look one up.
- There's no separate index of summaries. Lists and references read the entries' own rows with SQL, so each fact is stored once.
- The editor, the MCP server, and apps save through the gateway's storage contract, because Astro only reads. A save writes the working version in `data`, with a revision, and leaves the live version in `published` alone. Publishing copies `data` into `published`, and the deploy contract's `update` makes the change show.
- A page's `image` always holds its featured image, so reading it takes no extra query. The writer chooses it in the page's settings or on an image block, and a page saved without one gets its first image that isn't marked `decorative`.
- A page keeps its old addresses in `previousUrls`, each with its own `@id`. A redirect always goes straight to the current address, never through another redirect.
- A save names the version the writer started from. When the document changed since, the gateway's storage contract refuses the save, and the editor merges the two by each entry's `@id`.
- Planned after 1.0: live teamwork. A live session per page shows who's editing where and locks the block or paragraph each person is editing, so changes never clash. Blocks lock by their `@id`, and paragraphs of the text by their place. Each host implements one live interface, and a host without it falls back to save-and-merge.
- Deleting archives a document, with its blocks, revisions, and old addresses, so it can be restored. Its address answers 410 Gone. Permanent delete is only for archived documents, and it's how personal data is erased.
- History is a `revisions` table in the same database. A save adds a revision only for the rows that changed.
- The site setting `revisionsKept` sets how many revisions of each document are kept. Testing decides its default.
- Every global is a row with a fixed `@id`, like `footer`, because a site has one of each. Headers, menus, and promotions each have a short ID, because a site can have several.
- Everything is an `@id` + JSON document through the gateway's storage contract: content, globals, settings, app settings, accounts, and what visitors create.
- The gateway's storage contract has ten operations: `get`, `list`, `save`, `publish`, `archive`, `restore`, `delete`, `history`, `upload`, and `usage`. Each takes the reader, and the errors are a conflict on `save` and the gateway's `denied` and `failed`.
- The gateway's storage contract decides what each reader gets. Every read names who's asking, and private documents and fields are left out for a reader who may not see them.
- The MCP server writes through the gateway's storage contract with five tools: `save_content`, `publish_content`, `archive_content`, `restore_content`, and `upload_media`. The assistant acts as the signed-in person, within their role. Deleting for good stays in the editor.
- The MCP server also has `save_app` and `save_theme`. Code reaches the site only through a preview deploy that a person with the `apps` permission publishes. Colors and token values are site settings in the database, not code: `colorSource` and `tokenValues` on the `WebSite` row.
- Code reaches a site only through the deploy contract, with the operations `preview`, `publish`, and `discard`, filled in once per host by a host app, like the storage contract. A change to live content shows through its `update`, which answers live or building: the CMS saves and builds nothing itself, and the host app decides what to build and how. A new host needs the apps that fill in the storage and deploy contracts, and nothing else.
- An app's checks run in the deploy contract's `preview` on every code change, Morpheme's own updates included, and in the Appstore when an author publishes. They're automatic, and whoever made the change sees a failure.
- An account is a `Person`, with `email`, `role`, and the sign-in provider's `identifier` as private fields. A guest author is a `Person` without them.
- The site is a `WebSite` row, `@id` `site`, with its settings, like `theme` and `revisionsKept`. The business is an `Organization` row, `@id` `organization`. The theme is chosen in the editor, without a new deploy. The base theme's id is `material`, the same as its name.
- Adding a service means installing a provider app that fills in the storage contract for it, and nothing else.
- Each site has one gateway, not one per service. It's the one place where the CMS and its apps reach anything outside themselves, and it's one API with a namespace for each contract: `gateway.storage.*`, `media`, `auth`, `backup`, `deploy`, `email`, and `api`. It enforces permissions as declared at install, secrets, logging, and rate limits for every contract, so no app calls out directly.
- Every outside call that isn't storage, media, sign-in, backup, deploy, or email goes through `gateway.api.fetch`, to a host the app declared in `hosts`. Only a connector has `hosts`.
- Every contract returns a fixed shape, and a failure is one of four codes: `denied`, `rate-limited`, `conflict`, and `failed`. A provider's own error never reaches the CMS.
- Morpheme keeps no code for any provider. Provider code lives only in apps that fill in a contract, and most need none: they declare hosts, authentication, and requests.
- The word is contract, and the code that fills one in is a provider app, never an adapter, because in Astro an adapter already means a site's hosting target, like `@astrojs/cloudflare`.
- Icon sets come from the Appstore. Each has a prefix, like `fa`, and pairs its icons with Material Symbols names, so the picker shows no duplicates: a paired icon is shown once by its Material Symbols name, and an unpaired one with its prefix, like `fa:dragon`. The site's pack redraws Material Symbols names. A set can be SVG files or an icon font, and the site loads only the icons in use.
- Images are resized on upload or by the host's image service, because Astro can't resize them when a page is requested.
- The gateway is called Gateway, never API or API gateway.
- An app a developer writes has a folder with a readable name, like `src/apps/events/`, and its permanent ID in `app.json`. Its settings follow the ID.
- When an app is removed and installed again within 30 days, its saved keys and sign-ins come back. After that they're deleted.
- Every file with content holds its own ID, so renaming the file never changes it: a page or post in `id` at the top of its Markdown file, a block in a page file in the `#` of its `:::block{#b4m9}` line, and a header, menu, or an app's document in `@id`. A page written by hand without an ID gets one on its first save.
- The editor's Style menu has seven pages: Color, Elevation, Icons, Motion, Shape, Spacing, and Typography. Later, they're where you edit the theme, like its corner radius.

## Names

- Components and variants use Material 3's names.
- A CSS class is BEM with the `mo-` prefix, built from Material 3's component token name. Where a component has an Expressive token set, that one counts. [Naming conventions](../docs/develop/naming.md) holds the rules:

| Part of the token name | Class | Example |
| :--- | :--- | :--- |
| The component, after `md.comp.` | `mo-` + the block | `md.comp.nav-rail` → `mo-nav-rail` |
| A variant | the block + `--` + the variant | `md.comp.sheet.side` → `mo-sheet mo-sheet--side` |
| A part of the component | `__` + the element | `md.comp.rich-tooltip.subhead` → `mo-rich-tooltip__subhead` |

- A variant is always a modifier, also when Material 3 gives it a token set of its own: `md.comp.outlined-card` → `mo-card mo-card--outlined`, `md.comp.assist-chip` → `mo-chip mo-chip--assist`. Its tokens keep Material 3's name.
- A state that changes at runtime (pressed, selected, expanded, disabled, dragged) is an `aria-*` attribute, or a `data-*` attribute where no `aria-*` fits. There are no global `mo-is-*` or `mo-has-*` classes.
- A class has no `comp`: there are no `ref` or `sys` classes to tell it apart from.
- A component without Material 3 tokens, like the Form, takes its own name: `mo-form`.
- Tokens use Material 3's token names with only the prefix changed:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-sys-color-primary` |
| `md.comp.elevated-card.container.color` | `--mo-comp-elevated-card-container-color` |

## What's missing

None.

## Open questions

None.
