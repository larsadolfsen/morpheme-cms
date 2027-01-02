---
name: editor
description: Use when the editor's behavior, menus, window sizes or toolbars are decided or changed. The editor spec is internal: developers can't change the editor, so it is not on morpheme.dev.
---

# Editor

The editor is where a site's writers make and publish pages, posts, and the content types apps add, at `/editor/` on the site itself

```text
https://example.com/editor/
```

## First rule

The editor is the live site. At every size, it looks and behaves exactly as the published page will, and the user edits directly in that preview.

## Components

The editor uses Morpheme components (`theme/ui`, `Site*`) wherever possible. Own-built UI only where no component exists, and then built from `Site*` parts.

## Every screen

- **App bar:** it hides when you scroll down and comes back when you scroll up. In the page editor it stays in place, because the text toolbar sits right under it
- **Container colors:** the container color of a block or a section is always chosen with the shared `ThemeColorField`, never from a list of names. The field shows the color and its name, and opens the colors in a bottom sheet. Each color is a card with its name in the text color that goes with it, the selected one has a check mark, and the default comes first
- **Image picker:** an image for a page, a post, a promotion, the logo, or the favicon is chosen in the shared picker. It offers the images on the site, an upload, and the image sources from apps, or only the images on the site when you choose several. It's a full-screen dialog on compact and a basic dialog from medium, and only its buttons and Escape close it, so a click outside never loses a selection. An SVG can be uploaded only for the logo and the favicon, and isn't added to the files
- **Group headings:** the heading above a group comes from the shared `Group` component, which draws a heading element with the class `mo-typescale-label-large` and the color role `on-surface-variant`. The heading has no padding of its own, so it starts at the page's margin, in line with the edge of the list's boxes. A form's heading is a plain heading element with `mo-type-title-large`, not a component
- **List and details:** a list with the details of the chosen item uses the shared `ListDetail` layout. From an expanded window they stand side by side as a split pane, equally wide with 24 px between them: the details are in one rounded container on `surface-container-low`, never a side sheet, the list marks the chosen item, and the details side is always there, with a short text when nothing is chosen. Below a large window the main menu folds to its rail while both show. On compact and medium only the list shows, and the screen opens the details itself
- **Where a file is used:** a file's page ends with **Used on**, in one group per type, like Blog posts and Pages. A row looks like it does in that type's own list, with its picture, title and status, and has an arrow at the end, because a click opens it. Settings that use the file, and the website's design, are in the group **Website**
- **Widgets:** the Dashboard's widgets stand in the shared `WidgetGrid`, on the normal page, in edit mode, and while the page loads. It has two columns on compact and four from medium. A small widget takes one square cell on compact and two cells from medium, and a full widget takes the whole width, as do the notices above the widgets. A widget's title and text start at the card's padding. A title above a list lines up with the edge of its rows' boxes, also while the list is loading or empty, and the list then says so in the shared `EmptyNote`. In edit mode each widget stands in a frame with a drag handle and a menu button, and the frame under a dragged widget is marked
- **Selecting cards:** a card that can be selected with others, like a file on the Files screen, has a round check mark on its top start corner, as Material 3's selected photos and as a [selected block](#page-editor-screen) has. It's a checkbox. With a mouse it shows on the card you point at or focus, and on touch on none, until one is selected and every card shows it. The checkbox is an option of the `Card` component, for a card that starts with an image or an icon, and the card block on a site doesn't offer it

## Sign in

- **Sign-in:** a proven sign-in provider handles it, through the [auth contract](../../../docs/gateway/auth.md#the-auth-contract), and Morpheme never keeps passwords of its own
- **Accounts and roles:** Morpheme has its own, and they decide who can write on the site. Your account is your [`Person`](../../../docs/data/people-and-roles.md#people), and your email and role are private. See [Public and private](../../../docs/data/public-and-private.md)

## Write

- **In place:** the editor shows a page as the site does, with the site's theme, and you edit right on it. Text, images, links, dates, and buttons are edited where they sit: you type in the text, click a post's featured image, or long press it on touch, for a toolbar with its actions, click another image to replace it, and click a link or a date to change it. On a card, the headline, subhead, supporting text, and button labels are edited right on the card, and its long `text` is edited in its detail view, which opens like it does for a visitor. The header, footer, and supporting pane are edited the same way, on the page
- **Focus:** while a page is open for editing, the main navigation rail is hidden at every window size, so the page has the whole window. A back button in the top app bar returns to the content list, where the menu is
- **Insert menu:** adds a block. Each [component](../../../docs/develop/blocks.md#components) is its own choice, such as Filled card or Data table. The new block goes after the selected blocks, else after the part of the text with the caret, else at the end of the page, and is then selected
- **No blocks in cards:** a card can't hold other blocks for now
- **Block settings:** a panel is only for a setting with no place on the page, such as a block's `componentType`, `numberOfItemsShown`, or **Dynamic**. Dynamic is a switch on every block, not a block in the insert menu. Turning it on asks where the entries come from, and the block keeps its component. Anything you can see on the page is edited there. See [Page editor screen](#page-editor-screen)
- **Hidden menu items:** when a Tabs block with **Show submenus** off hides a menu item, a [dialog](../../../docs/components/dialog/basic.md) says why. It opens when you switch **Show submenus** off, or add such an item while it's off. For example, the headline is "Services will be hidden", the text is "It has no link, and submenus are off. Add a link or turn submenus on to show it.", and **Cancel** undoes what you just did, while **OK** keeps it
- **Missing icons:** when a Tabs block has **Show icons** on and some of the tabs or submenu items it shows have no icon, a [dialog](../../../docs/components/dialog/basic.md) says which. The headline is "Missing icons" and the text is like "Services and Contact have no icon.". It doesn't require you to add one, and the icons there are show. It opens when you switch **Show icons** on, or add such an item while it's on. **Cancel** undoes what you just did, and **OK** keeps it
- **Select:** with a mouse, the first click on a block selects it, and the second selects the item in it. A finger or a pen selects a block only with a long press, as Material 3's [gestures](https://m3.material.io/foundations/interaction/gestures) do, and a tap selects nothing. Once a block is selected, a tap on another adds it, and a tap on the selected one selects the item in it. A post's featured image is selected the same way
- **Reorder scope:** a block moves among the blocks and paragraphs of the page, and an item moves among the items of its own block, such as the entries of a list, and never leaves it. One shared reorder behaviour serves both
- **Copy, cut and paste:** blocks and items share one clipboard: keyboard shortcuts on a desktop, and Copy, Cut and Paste in the More menu on touch. It's how an item moves to another block or page. An item pastes only into a block that holds items, and shows in that block's style. A block pastes into the page, header, footer, or supporting pane, after what is selected, or else after the text with the caret. Copied blocks are kept in the browser until you sign out, for all pages of the site, and not for another site. An action that isn't possible now is off in the menu, not hidden. Copy style and Paste style are separate and move settings only
- **Move:** a block has a handle. Drag it to move the block, or press Move up or Move down, which also work from the keyboard and tell a screen reader the block's new place, such as "Card moved to place 2 of 5". Alt+Up and Alt+Down do the same. Every part of the text counts as a place, and a heading with its label is one. Blocks that stand together move together, and a block can move in and out of a section. Undo takes back a move as one step. The handle is in the selection toolbar, which hides while you drag, and it shows only where the main pointer is a mouse. A finger or a pen holds the block itself, which selects it, and drags it. It takes the other selected blocks along only when it was selected before. After a move, what moved is selected. A block that the page's template locks can't be moved, and no block moves past it
- **Block menu:** select one block or several, and a bar shows how many are selected with a way to clear them. Its menu has Duplicate (for one block, and only where the layout allows another), Hide or Show on the site, Remove, Copy style and Paste style, Select all, and Change to, which turns a block into another view of the same entries. Remove asks first and names the blocks. Copy style takes a block's settings, such as its `componentType`, `columnSpan`, and the changes in `breakpoints`, and Paste style puts them on the selected blocks of the same kind. Neither touches the blocks' content
- **First run:** while the site has no page or post, the start screen shows a card with the first things to do, such as writing a page or a post. It goes away when one exists, and you can close it
- **Crop:** a post's featured image has a Crop button in its toolbar. It shows the image in the shape it has at compact, at every window size. You drag the image in its frame, and zoom with two fingers or with the toolbar's buttons. Each change can be undone, and **Done** returns to the image's toolbar. See [Media](../../../docs/develop/media.md)
- **Images:** an uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for you to mark it as decorative. See [Every image is an ImageObject](../../../docs/develop/media.md#every-image-is-an-imageobject)

## Page editor screen

An open page has five parts: the app bar, a **Blocks** side sheet on the left, the page in the centre, a **Settings** side sheet on the right, and a docked toolbar at the bottom. The design spec is the Claude Doc "Open page editor: design spec".

- **App bar:** a small app bar with Back, the page name and its status under it, Save, and Publish. It stays in place while the page scrolls, and it has no search and no notifications. The status is text only and says when the page was last saved, like "Saved 3 min ago", or that it's saving, has changes that aren't saved, or couldn't be saved, with Try again beside it. From medium, Publish is a split button that publishes at once, with a menu of Schedule and, when the page is live, Unpublish, each of which opens its own dialog. Publish is off when there's nothing new to publish, and its menu still works. On compact, Save is an icon button that opens a menu with Save and Save and close, and Publish is a filled icon button that opens one dialog with a connected button group: Publish, Schedule, and Unpublish when the page is live, each a page of its own in the dialog. The choice changes what the dialog shows and the name of its confirming button. It starts on Publish, or on Schedule when the page has a publish time. When there's nothing new to publish, Publish says so and its confirming button is off. These dialogs have their buttons at the bottom at every window size: a filled one that confirms, and Cancel as a text button
- **Draft and Published:** primary tabs under the app bar, when the page is live and has a draft with changes that aren't live. **Draft** is where you edit. **Published** is the page as it is on the website. It's read-only: nothing on the page can be clicked, every button but Back is off, and the line under the page's name says that the website shows this version. What you typed in the draft stays while you look at it. A page has one draft
- **Blocks:** a list of Page, the header, each block with its items, the supporting pane, and the footer. A row selects its part and scrolls to it, and has a drag handle and a menu with Move up, Move down, and Remove. **Page** opens the page's settings
- **Page:** the page at the chosen window size, in the site's theme, scaled down when it's wider than the centre. There's no zoom and no separate preview
- **A block that can't be shown:** when a block can't be drawn or has nothing to see, such as a list with no rows, an outlined card stands in its place with the block's name and the first thing that's wrong with its data, or that the website fills it in. What's wrong has the error icon and the error color. You select, move, and remove it like any block
- **A wrong value:** when a block can be drawn but one of its values is wrong or missing, such as a card without a headline, the same card stands right under the block. It goes away when the value is right
- **View toolbar:** a small floating toolbar in the standard colors at the top right of the page. It holds the View menu (window size, **Full length** or **Fixed screen**, and the page's **Light**, **Dark**, or **System** colors) and the **Show helpers** toggle. With helpers hidden, the page shows no selection, no markers, and no hidden blocks, and can't be edited. It hides while something is selected
- **Selection:** a state layer and a round check mark on the block's top start corner, as on Material 3's selected photos, never an outline. It's a 24 dp checkbox, and it's empty on a block that isn't selected. With a mouse it shows on the block you point at, and once one is selected every block shows it. While a block is selected, a click or a tap on another adds it. A click in the text or Escape clears the selection. When a block is selected, its items and controls grow to 48 dp on touch and 44 dp with a pointer (`--mo-sys-target-size`). Unselected blocks look exactly like the page
- **Selection toolbar:** a floating toolbar with the selection's actions and a More menu. It sits above the selection, or below it when there's no room. When there's no room on either side, as with a tall image, it sits at the bottom of the page. An image's toolbar goes away when the page scrolls, and a click on the image, or a long press on touch, brings it back. On compact, the one for selected text sits above the docked toolbar instead, because the phone shows its own menu at the text
- **Settings:** tabs for **Page**, **Block**, and **Item**, of which only the ones that apply show. The tab of the most specific selection is open. Page settings have the tabs **Page**, **Search**, **Social**, and **History**. With several elements selected, only the fields with the same value show
- **Docked toolbar:** Blocks, Undo, Insert (the filled button, in the middle), Redo, and Settings, at every window size. It stays on screen while the page scrolls. The screen has no FAB
- **Panels:** on compact, Blocks and Settings are full-screen dialogs with a close icon and a headline, and changes apply at once. On medium they're modal side sheets, and from expanded standard ones. One is open at a time, and from extra-large both are open by default. The Settings side sheet is 360 dp wide. From medium up, a closed panel leaves an expand icon where it was

## Content

The editor's main menu:

| Menu | Opens |
| :--- | :--- |
| Dashboard | The start screen |
| Content | Pages (All pages, Layouts), Promotion, Tags, Files |
| One menu per [content type from an app](../../../docs/apps/content-types.md), like Blog, Recipes, or Products | All its items, Layouts, Collections, and Categories when its type has them |
| Business | The business's details |
| Style | Color, Elevation, Icons, Motion, Shape, Spacing, and Typography, one page each |
| Globals | Header, Menu, Footer, Supporting pane, [Templates](#templates) |
| Apps | Store, Connectors, Plugins, Themes |
| Settings | The site's settings, and Backups |

- **Content types:** each one, like Blog from the [Blog](../../../docs/apps/preinstalled/blog.md) app, has its own menu, which comes and goes with its app

- **Layouts:** a type's [layouts](../../../docs/data/pages-and-posts.md#layouts), and the pages an app adds once, like a checkout under Products
- **Collections:** a type's [collections](../../../docs/data/pages-and-posts.md#collections-categories-and-tags), each with its own page
- **Categories:** only for a type that schema.org gives a category, in `category`, like `Product`, or `recipeCategory` on `Recipe`. A post has none
- **Tags:** one list for the whole site, so a tag like "vegan" can be on posts and recipes alike
- **Promotions:** you pick a [promotion block](../../../docs/data/globals.md#promotions), fill in its settings, and choose its pages. The FAB block is called **Action button**. It takes up to six buttons, and from two it asks for a name and an icon for the round button that opens them as a menu
- **Blocks inside a promotion:** you're offered only the blocks the promotion allows, a required one can't be removed, and their design settings aren't shown. In a form you can add, remove, rename and reorder the fields. A field the promotion needs can be renamed and moved, but not removed. You're offered only the fields the promotion allows, and no way to add one when they're all there
- **Promotions that conflict:** when two want the same place on the same page, both say so, before and after you publish: the other one's name, the pages they share, and which one shows there. It's a text that stays while the conflict does, and you can still publish. The MCP says the same
- **On the page its button opens:** a switch on every promotion, off by default, stored as `showOnTarget`

A list of entries belongs to its block, so the menu has no item for lists. Redirects and the links between pages are apps, the [Redirects](../../../docs/apps/preinstalled/redirects.md) and [Link checker](../../../docs/apps/preinstalled/link-checker.md) apps, each with its own page under **Apps › Plugins**.

An app's page has a **Usage** list: every page, layout, template and app that uses it or links to it, each a link into the editor on that page with that item selected. **Remove** archives the app through the archive dialog, which lists the same. The page of an app that isn't installed has the main action **Install**. An archived app has the text buttons **Delete keys** and **Delete data** beside it, each only while there is something to delete, and each asks to confirm.

The app's name, developer, status, version, and short text are in an outlined card, 4 columns wide. The page's actions, like Install, Update, Uninstall, **Delete keys**, and **Delete data**, are in a standard side sheet called **Actions** from the large breakpoint, which stays open and stacks them with the main one on top, and in a row at the bottom of the page below it.

## Window sizes

You edit every window size, mobile first. The View menu starts at **Compact - Phone**, and it edits: what you change while a size is selected applies to that size, and you see the page at that size as you type. A change made at Compact - Phone is stored as compact. Each larger size holds only what you change from the size below it, so a change at a smaller size reaches every larger size that has not changed the same field.

- **Marked:** a field changed at the selected size is marked, and the View menu shows how many changes each size holds
- **Reset:** a marked field has a Reset to inherited action, which removes the change and shows the value from the size below

This works for every block and for the header, footer, and supporting pane, which you edit like a page: text and blocks, including their buttons and links. See [Breakpoints](../../../docs/foundations/layout/breakpoints/overview.md#block-breakpoints).

- **Supporting pane:** you can edit it, but it shows only on a layout with `supportingPane: true`. The layout's settings have the switch

## Layouts

Each content type's **Layouts** lists its [layouts](../../../docs/data/pages-and-posts.md#layouts), like **Recipes › Layouts**.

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
- **Editing a copy:** an edit changes only this copy, and a snackbar offers **Edit template**. The header, footer, and supporting pane work the same way: an edit changes this page only, and the snackbar offers **Edit for all pages**. The block menu has **Edit template**, **Reset to template** on a marked part, and **Unlink**
- **For every page:** needs `globals`. A writer without it sees only **Unlink**
- **In use:** each template shows how many pages have a copy, with their names. Archiving marks the copies, so the archive dialog lists them
- **Stored:** see the [Templates](../../../docs/develop/templates.md) page

## Save and publish

- **Save:** keeps your changes, and a revision of them, without changing the live page. See [Saving](../../../docs/data/reading-and-saving.md#saving)
- **Someone else saved too:** when another writer saved the same page while you worked on it, the editor shows both versions and merges what it can, entry by entry. You choose only when you both changed the same entry
- **Delete:** archives a page, so it leaves the site. Restore brings it back with its blocks and history. Only an archived page can be deleted for good, by hand after a confirm that lists every place it's marked, or by the archive after 30 days
- **Draft:** a new page is a `Draft` until you publish it. See [Status](../../../docs/data/status-and-history.md#status)
- **Publish:** puts your latest version on the site, and the change shows within seconds
- **History:** every document you edit has a **History** action: a page, a post, a block's page, a global, a layout, a template, and **Settings** itself. It lists recent saves with who saved each, and for a page each time it was published or unpublished and who did it. It shows what changed in each save, and restores any of them as a new save. How many it keeps is the site's `revisionsKept`, 50 by default. Files aren't in history: a replaced image keeps its old file until you delete it for good
- **Schedule:** sets when the page's draft goes live, when the page leaves the site, or both, like new prices from 1 January. You can move or cancel each time. See [Schedule](../../../docs/data/status-and-history.md#schedule)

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

- **Start screen:** has widgets, and each person places, orders and sets up their own. When a task has failed for 24 hours, a card above everyone's widgets names it. It goes away when the task works again, or when someone closes it, which hides it for everyone who can see it
- **Theme:** the editor uses the site's theme, and each person can choose another theme for the editor, for themselves only
- **Apps:** add pages, widgets and settings to the editor. See [Apps](../../../docs/apps/overview.md)

## Read more

- [Data](../../../docs/data/overview.md), for how pages, posts, and other content types are stored and saved
- [Data model](../../../docs/data/overview.md), for every field, and what `Draft`, `Published`, and `Archived` mean
- [Blocks](../../../docs/develop/blocks.md), for the components the insert menu offers
- [Themes](../../../docs/develop/themes.md), for how the site's theme and the editor's theme are chosen
- [Apps](../../../docs/apps/overview.md), for how an app adds pages, widgets and settings to the editor
- [Backups](../../../docs/develop/backups.md), for the backup contract behind **Settings › Backups**

## What's missing

- A guided first-run tour, planned for much later: steps that point at the insert menu, a block's handle, and the View menu.
- Live teamwork, planned after 1.0: you see who's editing the page, and the block or paragraph someone is editing is locked with their name until they leave it.

## Open questions

- Draft and Published are tabs, not a View menu. Where are the window size, the length, and the colors of the page chosen?
