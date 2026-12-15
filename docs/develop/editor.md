# Editor

The editor is where a site's writers make and publish pages, posts, and the content types apps add, at `/editor/` on the site itself

```text
https://example.com/editor/
```

## Sign in

- **Sign-in:** a proven sign-in provider handles it, through the [sign-in interface](apps.md#the-sign-in-interface), and Morpheme never keeps passwords of its own
- **Accounts and roles:** Morpheme has its own, and they decide who can write on the site. Your account is your [`Person`](../foundations/content-types.md#people), and your email and role are private. See [Public and private](../foundations/data-model.md#public-and-private)

## Roles

Each account has one role, and the role decides what the person may do. The storage interface checks it on every operation, so no part of the site, the editor, or an app can go around it.

Three roles come with every site:

| Role | May |
| :--- | :--- |
| Admin | Everything: settings, the theme, apps, accounts, roles, and deleting for good |
| Editor | Write, publish, and archive all content, edit globals and promotions, and read messages |
| Writer | Write and save drafts of their own pages and posts. An editor or an admin publishes them |

The roles are made of permissions. Morpheme checks the permissions, not the role's name, so an app can add roles of its own, like a store app's shop manager who edits only products:

| Permission | Lets a person |
| :--- | :--- |
| `writeOwn` | Write and save their own pages and posts |
| `writeAll` | Write and save any content |
| `publish` | Publish and schedule content |
| `archive` | Archive and restore content |
| `delete` | Delete archived content for good |
| `globals` | Edit the header, menus, footer, notice, promotions, and templates |
| `messages` | Read and delete messages from forms |
| `settings` | Change the site's settings and theme |
| `apps` | Install, set up, and remove apps |
| `accounts` | Add accounts, and give them roles |

- **More roles:** come from an app, which can also limit a role to some content types, like a store app's `Product`
- **Apps' own permissions:** an app can add permissions for what it adds, like a booking app's `bookings`
- **Admin:** keeps every permission, and a site always has at least one admin


## Write

- **In place:** the editor shows a page as the site does, with the site's theme, and you edit right on it. Text, images, links, dates, and buttons are edited where they sit: you type in the text, click an image to replace it, and click a link or a date to change it. The header, footer, and sidebar are edited the same way, on the page
- **Insert menu:** adds a block. Each [component](blocks.md#components) is its own choice, such as Filled card or Data table
- **Block settings:** a panel is only for a setting with no place on the page, such as a block's `componentType` or `numberOfItemsShown`. Anything you can see on the page is edited there. Settings open in a [standard side sheet](../components/side-sheet/standard.md) beside the page from medium up, so the page stays visible and shows the result as you change it. On compact they open in a [full-screen dialog](../components/dialog/full-screen.md)
- **Move:** a block has a handle. Drag it to move the block, or press Move up or Move down, which also work from the keyboard and tell a screen reader the block's new place, such as "Card moved to place 2 of 5"
- **Block menu:** select one block or several, and a bar shows how many are selected with a way to clear them. Its menu has Duplicate (for one block, and only where the template allows another), Hide or Show on the site, Remove, Copy style and Paste style, Select all, and Change to, which turns a block into another view of the same entries. Remove asks first and names the blocks. Copy style takes a block's settings, such as its `componentType`, `columnSpan`, and the changes in `breakpoints`, and Paste style puts them on the selected blocks of the same kind. Neither touches the blocks' content
- **First run:** while the site has no page or post, the start screen shows a card with the first things to do, such as writing a page or a post. It goes away when one exists, and you can close it
- **Images:** an uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for you to mark it as decorative. See [Every image is an ImageObject](../foundations/media.md#every-image-is-an-imageobject)

## Content

The editor's main menu:

| Menu | Opens |
| :--- | :--- |
| Dashboard | The start screen |
| Content | Pages (All pages, Templates), Promotion, Tags, Files |
| One menu per [content type from an app](apps.md#content-types-from-apps), like Blog, Recipes, or Products | All its items, Templates, Collections, and Categories when its type has them |
| Business | The business's details |
| Style | The theme, colors, and icons |
| Globals | Header, Menu, Mobile menu, Footer, Sidebar, FAB, [Saved blocks](#saved-blocks) |
| Apps | Store, Connectors, Plugins, Themes |
| Settings | The site's settings |

- **Content types:** each one, like Blog from the [Blog](../apps/blog.md) app, has its own menu, which comes and goes with its app

- **Templates:** a type's [templates](../foundations/content-types.md#templates), and the pages an app adds once, like a checkout under Products
- **Collections:** a type's [collections](../foundations/content-types.md#collections-categories-and-tags), each with its own page
- **Categories:** only for a type that schema.org gives a category, in `category`, like `Product`, or `recipeCategory` on `Recipe`. A post has none
- **Tags:** one list for the whole site, so a tag like "vegan" can be on posts and recipes alike

A list of entries belongs to its block, so the menu has no item for lists. Redirects and the links between pages are apps, the [Redirects](../apps/redirects.md) and [Link checker](../apps/link-checker.md) apps, each with its own page under **Apps › Plugins**.

## Window sizes

You edit every window size, mobile first. A window-size switcher above the page starts at compact, and it edits: what you change while a size is selected applies to that size, and you see the page at that size as you type. Each larger size holds only what you change from the size below it, so a change at a smaller size reaches every larger size that has not changed the same field.

- **Marked:** a field changed at the selected size is marked, and the switcher shows which sizes hold changes
- **Reset:** a marked field has a Reset to inherited action, which removes the change and shows the value from the size below

This works for every block and for the header, footer, and sidebar, which you edit like a page: text and blocks, including their buttons and links. See [Layout](../foundations/layout.md#breakpoints).

- **Sidebar:** you can edit it, but it shows only on a template with `sidebar: true`. The template's settings have the switch

## Templates

Each content type's **Templates** lists its [templates](../foundations/content-types.md#templates), like **Recipes › Templates**.

- **Edit:** a template opens like a page, with one of its items filled in
- **Default:** you choose one template per type as the default
- **New:** you add another template for a type, like one for gift cards
- **In use:** each template shows how many items use it
- **Who may edit:** a person with the `globals` permission, because a template changes every page that uses it. A writer can still pick a template for their own item

## Saved blocks

**Globals › Saved blocks** holds blocks you saved with their content, like "Opening hours" or "Pricing cards".

- **Save:** any block on a page can be saved under a name
- **Insert:** a saved block is offered in the insert menu, and inserting it places a copy that you change on that page alone
- **Stored:** a saved block is a block row of its own, with no page
- **Where it may go:** the same templates as the block it was made from. See [Where a block may go](blocks.md#where-a-block-may-go)

## Save and publish

- **Save:** keeps your changes, and a revision of them, without changing the live page. See [Saving](data.md#saving)
- **Someone else saved too:** when another writer saved the same page while you worked on it, the editor shows both versions and merges what it can, entry by entry. You choose only when you both changed the same entry
- **Delete:** archives a page, so it leaves the site. Restore brings it back with its blocks and history. Only an archived page can be deleted for good
- **Draft:** a new page is a `Draft` until you publish it. See [Status](../foundations/data-model.md#status)
- **Publish:** puts your latest version on the site, and the change shows within seconds
- **History:** lists a page's recent saves, and you can restore any of them. How many it keeps is a site setting
- **Scheduled:** a published page with a future `datePublished` appears at that time
- **Scheduled change:** on a live page, **Schedule** saves your changes to publish at a date and time you pick, like new prices from 1 January. The page lists its scheduled changes, and you can move or cancel each one. See [Drafts and history](../foundations/data-model.md#drafts-and-history)

## Make it yours

- **Start screen:** has widgets, and each person places, orders and sets up their own
- **Theme:** the editor uses the site's theme, and each person can choose another theme for the editor, for themselves only
- **Apps:** add pages, widgets and settings to the editor. See [Apps](apps.md)

## Read more

- [Data](data.md), for how pages, posts, and other content types are stored and saved
- [Data model](../foundations/data-model.md), for every field, and what `Draft`, `Published`, and `Archived` mean
- [Blocks](blocks.md), for the components the insert menu offers
- [Themes](themes.md), for how the site's theme and the editor's theme are chosen
- [Apps](apps.md), for how an app adds pages, widgets and settings to the editor

## What's missing

- A guided first-run tour, planned for much later: steps that point at the insert menu, a block's handle, and the window-size switcher.
- Live teamwork, planned after 1.0: you see who's editing the page, and the block or paragraph someone is editing is locked with their name until they leave it.

## Open questions

None.
