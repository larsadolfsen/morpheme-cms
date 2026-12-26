# People and roles

Each person who works on the site is a `Person`, and a role says what they may do

## People

An author is a `Person` row, with a short `@id`. A post names its author by that `@id`, like `"author": { "@id": "u5n2" }`:

```json
{
  "@type": "Person",
  "@id": "u5n2",
  "name": "Sam Rivera",
  "description": "Writes about food and the harbor.",
  "image": { "@id": "m8k4" },
  "url": "/authors/sam-rivera/"
}
```

- **Public:** the JSON-LD publishes a `Person` as the post's `author`
- **Account:** a person who can sign in has `email`, `role`, and `identifier`, the sign-in provider's user ID, on the same `Person`. Those fields are private. `role` refers to a `Role` row by its `@id`, like `{ "@id": "editor" }`. See [Public and private](public-and-private.md)
- **Roles:** each role is a row of its own, a `Role` with a `roleName` and its `permissions`. Every site has three, with fixed `@id`s: `admin`, `editor`, and `writer`. An app can add more. See [Roles](#roles)
- **Guest author:** a `Person` without those fields, so they can't sign in

## Roles

Each account has one role, and the role decides what the person may do. The gateway's storage contract checks it on every operation, so no part of the site, the editor, or an app can go around it.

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
| `globals` | Edit the header, menus, footer, notice, promotions, layouts, and [templates](../develop/templates.md) |
| `messages` | Read and delete messages from forms |
| `settings` | Change the site's settings and theme |
| `apps` | Install, set up, and remove apps |
| `accounts` | Add accounts, and give them roles |
| `backups` | Make backups, and restore the site from one. See [Backups](../develop/backups.md) |

- **More roles:** come from an app, which can also limit a role to some content types, like a store app's `Product`
- **Apps' own permissions:** an app can add permissions for what it adds, like a booking app's `bookings`
- **Admin:** keeps every permission, and a site always has at least one admin

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
