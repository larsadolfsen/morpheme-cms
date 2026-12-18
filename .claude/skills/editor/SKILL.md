---
name: editor
description: Use when the editor's behavior, menus, window sizes or toolbars are decided or changed. The editor spec is internal: developers can't change the editor, so it is not on morpheme.dev.
---

# Editor

The editor is where a site's writers make and publish pages, posts, and the content types apps add, at `/editor/` on the site itself

```text
https://example.com/editor/
```

## Components

The editor uses Morpheme components (`theme/ui`, `Site*`) wherever possible. Own-built UI only where no component exists, and then built from `Site*` parts.

## Sign in

- **Sign-in:** a proven sign-in provider handles it, through the [auth contract](../../../docs/develop/apps.md#the-auth-contract), and Morpheme never keeps passwords of its own
- **Accounts and roles:** Morpheme has its own, and they decide who can write on the site. Your account is your [`Person`](../../../docs/develop/content-types.md#people), and your email and role are private. See [Public and private](../../../docs/develop/data-model.md#public-and-private)

## Write

- **In place:** the editor shows a page as the site does, with the site's theme, and you edit right on it. Text, images, links, dates, and buttons are edited where they sit: you type in the text, click an image to replace it, and click a link or a date to change it. The header, footer, and sidebar are edited the same way, on the page
- **Focus:** while a page is open for editing, the main navigation rail is hidden at every window size, so the page has the whole window. A back button in the top app bar returns to the content list, where the menu is
- **Insert menu:** adds a block. Each [component](../../../docs/develop/blocks.md#components) is its own choice, such as Filled card or Data table
- **Settings:** a panel is only for a setting with no place on the page, such as a block's `componentType` or `numberOfItemsShown`. Anything you can see on the page is edited there. See [Screen](#screen)
- **Reorder scope:** a block moves among the blocks and paragraphs of the page, and an item moves among the items of its own block (lists, cards, rows) and never leaves it. One shared reorder behaviour serves both, with the level as its scope
- **Copy, cut and paste:** blocks and items share one clipboard behaviour: keyboard shortcuts on a desktop, Copy, Cut and Paste in the More menu on touch. It is how an item moves to another block or page, since drag keeps an item inside its block. An item pastes only into a block that holds items and shows in that block's style through the shared item model (its schema.org type decides the fields). A block pastes into the page, header, footer or aside. Copy style and Paste style stay separate and move settings only
- **Move:** a block has a handle. Drag it to move the block, or press Move up or Move down, which also work from the keyboard and tell a screen reader the block's new place, such as "Card moved to place 2 of 5"
- **Block menu:** select one block or several, and a bar shows how many are selected with a way to clear them. Its menu has Duplicate (for one block, and only where the layout allows another), Hide or Show on the site, Remove, Copy style and Paste style, Select all, and Change to, which turns a block into another view of the same entries. Remove asks first and names the blocks. Copy style takes a block's settings, such as its `componentType`, `columnSpan`, and the changes in `breakpoints`, and Paste style puts them on the selected blocks of the same kind. Neither touches the blocks' content
- **First run:** while the site has no page or post, the start screen shows a card with the first things to do, such as writing a page or a post. It goes away when one exists, and you can close it
- **Images:** an uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for you to mark it as decorative. See [Every image is an ImageObject](../../../docs/develop/media.md#every-image-is-an-imageobject)

## Screen

An open page has five parts: the **header**, a **Blocks** side sheet on the left, the **screen view** in the centre, a **Settings** side sheet on the right, and a **docked toolbar** at the bottom. The design spec is the Claude Doc "Open page editor: design spec"; this is what it settles.

- **Header:** a small top app bar with Back, the page name and its save status, Save, and Publish. Publish is a split button whose menu has Schedule change. On compact, Save is an icon button that opens a menu with Save and Save and close. Nothing else sits there
- **Blocks (left):** a side sheet holding a list: Page, the header, each block with its items, the aside and the footer. A row selects its block or item, and has a drag handle and a menu with Move up, Move down and Remove
- **Screen view (centre):** the page at the chosen screen size, in the site's own theme, scaled down to fit. At the top right a small floating toolbar holds the View menu (screen size, view, page colours) and the Show helpers toggle. Show helpers hides the selection, the floating bar, the changed markers and hidden blocks
- **Selecting:** a tint and a checkbox, never an outline. On touch a tap selects (a recorded Material 3 deviation, see the `material-3` skill), and a long press picks the block up to move it. The first tap in a block selects the block and its items grow to 48 dp, a second tap selects an item. Unselected blocks look exactly like the page. A floating toolbar above the selection holds its actions and a More menu
- **Settings (right):** tabs at the top, Page, Block and Item, of which only the ones that apply show, and the tab of the most specific selection is open. Page settings have secondary tabs Page, Search, Social and History. With several elements selected, only the fields with the same value show. Dynamic is a setting on any block (Written here or Filled from data), not a block
- **Docked toolbar:** Blocks, Undo, Insert (the filled button, in the middle), Redo, Settings, at every window size. It stays on screen while scrolling
- **Panels:** below 840 px they are modal side sheets, full screen on compact, and one is open at a time. From 840 px they are standard side sheets, one at a time on expanded and both from 1200 px. Both collapse, and a collapsed panel leaves an expand icon at the centre's edge from medium up
- **Shared items:** the first edit in a template block, or in the header, footer or aside, asks whether to edit the template (or all pages) or just this block (or page)
- **Targets:** 48 dp on touch and 44 dp with a pointer, from `--mo-sys-target-size`. Items grow when their block is selected

## Content

The editor's main menu:

| Menu | Opens |
| :--- | :--- |
| Dashboard | The start screen |
| Content | Pages (All pages, Layouts), Promotion, Tags, Files |
| One menu per [content type from an app](../../../docs/develop/apps.md#content-types-from-apps), like Blog, Recipes, or Products | All its items, Layouts, Collections, and Categories when its type has them |
| Business | The business's details |
| Style | The theme, colors, and icons |
| Globals | Header, Menu, Mobile menu, Footer, Sidebar, FAB, [Templates](#templates) |
| Apps | Store, Connectors, Plugins, Themes |
| Settings | The site's settings, and Backups |

- **Content types:** each one, like Blog from the [Blog](../../../docs/apps/blog.md) app, has its own menu, which comes and goes with its app

- **Layouts:** a type's [layouts](../../../docs/develop/content-types.md#layouts), and the pages an app adds once, like a checkout under Products
- **Collections:** a type's [collections](../../../docs/develop/content-types.md#collections-categories-and-tags), each with its own page
- **Categories:** only for a type that schema.org gives a category, in `category`, like `Product`, or `recipeCategory` on `Recipe`. A post has none
- **Tags:** one list for the whole site, so a tag like "vegan" can be on posts and recipes alike

A list of entries belongs to its block, so the menu has no item for lists. Redirects and the links between pages are apps, the [Redirects](../../../docs/apps/redirects.md) and [Link checker](../../../docs/apps/link-checker.md) apps, each with its own page under **Apps › Plugins**.

## Window sizes

You edit every window size, mobile first. The View menu at the top right of the screen view starts at Compact - Phone, and it edits: what you change while a size is selected applies to that size, and you see the page at that size as you type. Each larger size holds only what you change from the size below it, so a change at a smaller size reaches every larger size that has not changed the same field.

- **Marked:** a field changed at the selected size is marked, and the View menu shows how many changes each size holds
- **Reset:** a marked field has a Reset to inherited action, which removes the change and shows the value from the size below

This works for every block and for the header, footer, and sidebar, which you edit like a page: text and blocks, including their buttons and links. See [Breakpoints](../../../docs/foundations/layout/breakpoints/overview.md#block-breakpoints).

- **Sidebar:** you can edit it, but it shows only on a layout with `sidebar: true`. The layout's settings have the switch

## Layouts

Each content type's **Layouts** lists its [layouts](../../../docs/develop/content-types.md#layouts), like **Recipes › Layouts**.

- **Edit:** a layout opens like a page, with one of its items filled in
- **Default:** you choose one layout per type as the default
- **New:** you add another layout for a type, like one for gift cards
- **In use:** each layout shows how many items use it
- **Who may edit:** a person with the `globals` permission, because a layout changes every page that uses it. A writer can still pick a layout for their own item

## Templates

**Globals › Templates** holds [templates](../../../docs/develop/templates.md): one or more blocks saved to reuse, like "Opening hours" or "Pricing cards". Apps and themes can add some too.

- **Save:** select one or more blocks and choose **Save as template**, which asks for a name and replaces the blocks on the page with a copy of the new template. Only a person with `globals` can
- **Insert:** the insert menu offers templates beside the blocks, and only where every block in the template may go. Inserting places a linked copy
- **Marker:** a copy shows a small link badge with the template's name, and a block or the text that is changed only on this copy shows a changed marker
- **Editing a copy:** the first edit of a part asks **Only here** or **Everywhere**, and remembers the choice for the rest of the editing session. The block menu has **Edit template**, **Reset to template** on a marked part, and **Unlink**
- **Everywhere:** needs `globals`. A writer without it sees only **Only here** and **Unlink**
- **In use:** each template shows how many pages have a copy, with their names, and can't be archived until none do
- **Stored:** see the [Templates](../../../docs/develop/templates.md) page

## Save and publish

- **Save:** keeps your changes, and a revision of them, without changing the live page. See [Saving](../../../docs/develop/data.md#saving)
- **Someone else saved too:** when another writer saved the same page while you worked on it, the editor shows both versions and merges what it can, entry by entry. You choose only when you both changed the same entry
- **Delete:** archives a page, so it leaves the site. Restore brings it back with its blocks and history. Only an archived page can be deleted for good
- **Draft:** a new page is a `Draft` until you publish it. See [Status](../../../docs/develop/data-model.md#status)
- **Publish:** puts your latest version on the site, and the change shows within seconds
- **History:** every document you edit has a **History** action: a page, a post, a block's page, a global, a layout, a template, and **Settings** itself. It lists recent saves with who saved each, shows what changed in each one, and restores any of them as a new save. How many it keeps is the site's `revisionsKept`, 50 by default. Files aren't in history: a replaced image keeps its old file until you delete it for good
- **Scheduled:** a published page with a future `datePublished` appears at that time
- **Scheduled change:** on a live page, **Schedule** saves your changes to publish at a date and time you pick, like new prices from 1 January. The page lists its scheduled changes, and you can move or cancel each one. See [Drafts and history](../../../docs/develop/data-model.md#drafts-and-history)

## Backups

**Settings › Backups** is for the people with the `backups` permission, which only an admin has by default. See [Backups](../../../docs/develop/backups.md).

- **List:** every restore point, newest first, from the host and from each backup destination app. Each shows its name, its time, its size, and where it's kept
- **Health:** each source shows when it last made a point, and a destination that failed shows the reason and when it last worked. The start screen warns the admin when no point is newer than two days
- **Back up now:** makes a restore point, with a name you can give it, like "Before the redesign"
- **Restore:** you pick a point and the editor names what it replaces. It asks you to type the site's name to confirm, and for the private key when the point is an encrypted export. While it runs, saving is off and the site keeps showing its published pages. When it's done the editor says so, and **Undo restore** puts the site back as it was
- **Keys:** the screen shows the public key and when it was made. It never shows the private key. **Make a new key** asks first, because exports made with the old key still need the old private key
- **Destinations:** the apps with the job `backup-destination`, each with its status, when its last backup arrived, and when its archive was last checked. A destination that needs a sign-in has **Connect**, which sends you to the service and back, and shows the hosts and scopes it asks for first. A link to **Apps** adds one
- **Test restore:** the screen reminds the admin to run `morpheme backup verify` when none ran in 90 days, and says how
- **History instead:** one page, global, or setting goes back through its own **History**, not through a restore. Use **Backups** when the whole site, or the database, is wrong

## Make it yours

- **Start screen:** has widgets, and each person places, orders and sets up their own
- **Theme:** the editor uses the site's theme, and each person can choose another theme for the editor, for themselves only
- **Apps:** add pages, widgets and settings to the editor. See [Apps](../../../docs/develop/apps.md)

## Read more

- [Data](../../../docs/develop/data.md), for how pages, posts, and other content types are stored and saved
- [Data model](../../../docs/develop/data-model.md), for every field, and what `Draft`, `Published`, and `Archived` mean
- [Blocks](../../../docs/develop/blocks.md), for the components the insert menu offers
- [Themes](../../../docs/develop/themes.md), for how the site's theme and the editor's theme are chosen
- [Apps](../../../docs/develop/apps.md), for how an app adds pages, widgets and settings to the editor
- [Backups](../../../docs/develop/backups.md), for the backup contract behind **Settings › Backups**

## What's missing

- A guided first-run tour, planned for much later: steps that point at the insert menu, a block's handle, and the View menu.
- Live teamwork, planned after 1.0: you see who's editing the page, and the block or paragraph someone is editing is locked with their name until they leave it.

## Open questions

None.
