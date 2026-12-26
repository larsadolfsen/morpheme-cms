# Archive and delete

What you delete is archived first, so you can bring it back for 30 days

Removing anything archives it, whatever it is: a page, a post, an item, media, a block, a template, a layout, a content type, or an app. Nothing is deleted directly, so nothing is lost by mistake.

- **Archive:** the thing, its blocks, its revisions, and its old addresses stay, and **Restore** brings it all back as it was
- **Links first:** a link is anything that points at the thing by address or `@id`: a link in text, an entry's `item`, an `image`, a menu item. Before it archives, the editor opens a dialog that lists every link and every use, and **Archive** stays off until no link is left. A person changes or removes each link first. Clicking a link or a use opens the editor on that page, with that item selected. The MCP server's `archive_content` refuses in the same way and names the links
- **Uses are marked:** a use is where the thing is placed rather than linked to, like an app's block on a page, a copy of a template, or an item that has a layout. Archiving doesn't touch the page. Each block and copy that uses it is marked archived, with `archivedBy` naming the `@id` of what was archived. An archived app's code is left out of the next build, and pages skip the marked uses when they render, so nothing breaks. An item whose layout is archived keeps its `layout` and shows the default layout until the layout is restored. The data stays
- **Restore:** restoring the thing removes the marks, and everything returns in place, because nothing else was changed
- **A new page** can take an archived page's address, as it can an old address
- **Media** works the same way: archiving keeps the file, and a permanent delete removes it from file storage
- **Deleted after a time:** an archived thing is deleted for good after 30 days. The site setting `archiveKeptDays`, on the [`WebSite`](globals.md#the-site-and-the-business), changes the number for one site, and `0` turns the deletion off. Each archived thing shows the day it will be deleted, and the editor warns the people with the `delete` permission before things are deleted. The task that publishes scheduled pages also runs this.
- **Deleted by hand:** a person with the `delete` permission can delete an archived thing at once, and this is how personal data, like an account or a booking, is erased. The editor first lists every place the thing is marked as a use and asks to confirm. Deleting removes those marked blocks and copies from their pages too, whether it's by hand or after the time. An assistant can archive, and only a person deletes by hand
- **A deleted thing is gone:** its blocks and revisions go with it, and so do its marked uses. Only an archived thing can be deleted

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
