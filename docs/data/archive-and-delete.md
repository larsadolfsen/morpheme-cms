# Archive and delete

What you delete is archived first, so you can bring it back for 30 days

Removing anything archives it, whatever it is: a page, a post, an item, media, a block, a template, a layout, a content type, or an app. Nothing is deleted directly, so nothing is lost by mistake.

## Archive and restore

- **Archive:** the thing stays, with its blocks, its revisions, its publish history, and its old addresses
- **Restore:** brings it all back as it was
- **Its address:** a new page can take an archived page's address, as it can an old address
- **Media:** works the same way. Archiving keeps the file, and a permanent delete removes it, and every copy and size of it, from file storage

### Links come first

A link is anything that points at the thing by its address or `@id`: a link in text, an entry's `item`, an `image`, or a menu item. A person changes or removes each link before the thing can be archived:

- **In the editor:** a dialog opens before it archives, and lists every link and every use. **Archive** stays off until no link is left. Clicking a link or a use opens the editor on that page, with that item selected
- **Through the MCP server:** `archive_content` refuses in the same way, and names the links

### Uses are marked

A use is where the thing is placed, not linked to, like an app's block on a page, a copy of a template, or an item that has a layout. Archiving doesn't touch the page:

- **The mark:** each block and copy that uses the thing is marked archived, with `archivedBy` naming the `@id` of what was archived. The data stays
- **On the site:** pages skip the marked uses when they render, so nothing breaks
- **An archived app:** its code is left out of the next build
- **An archived layout:** an item that uses it keeps its `layout`, and shows the default layout until the layout is restored
- **Restoring the thing:** removes the marks, and everything returns in place, because nothing else was changed

## Delete for good

Only an archived thing can be deleted. Its blocks, revisions, and publish history go with it. The blocks and copies marked as its uses are removed from their pages too, whether a person deletes it or the time runs out.

- **After a time:** an archived thing is deleted for good after 30 days. The site setting `archiveKeptDays`, on the [`WebSite`](globals.md#the-site-and-the-business), changes the number for one site, and `0` turns the deletion off
- **With a warning:** each archived thing shows the day it will be deleted, and the editor warns the people with the `delete` permission before things are deleted
- **The task:** a [task](../gateway/incoming.md#tasks) of Morpheme's own runs this each day
- **By hand:** a person with the `delete` permission can delete an archived thing at once. This is how personal data, like an account or a booking, is erased. The editor first lists every place the thing is marked as a use, and asks to confirm
- **Assistants:** an assistant can archive, and only a person deletes by hand

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
