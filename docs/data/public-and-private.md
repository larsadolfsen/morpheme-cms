# Public and private

A visitor sees only published documents, and some types and fields are always private

Everything is a document with an `@id`: content, globals, the site's settings, an app's settings, accounts, and what visitors create. All of it is saved and read through the gateway's storage contract, the fixed set of operations for content.

Some documents and some fields are private. The storage contract decides what each reader gets:

| Reader | Gets |
| :--- | :--- |
| A visitor, through the site | Published, public documents, without their private fields |
| A signed-in account | What its `role` allows, private documents and fields included |
| An app | What its [`permissions`](../apps/permissions.md#permissions) in `app.json` allow |

The `@type` sets what's private:

| `@type` | Private |
| :--- | :--- |
| `Person` | `email`, `role`, and `identifier`, the sign-in provider's user ID |
| `SoftwareApplication` | The whole document: an app's install record and its settings |
| `Message` | The whole document: what a visitor sent through a form |
| An action a visitor creates, like `AgreeAction` for a cookie consent or `ReserveAction` for a booking | The whole document |

- **One rule for every reader:** the site, the editor, the MCP server, apps, and exports all read through the storage contract, so a private field never reaches the JSON-LD or a page
- **Apps:** an app's `app.json` lists the private types and fields it adds
- **Images and videos:** the original of an image or a video is private, and visitors get a copy of a public one, without the personal information in the file, like the GPS position or a name. See [Media providers](../gateway/media.md#media-providers)

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
