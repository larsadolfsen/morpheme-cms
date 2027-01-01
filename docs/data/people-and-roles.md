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
  "image": { "@id": "m8k4", "description": "Sam Rivera at the harbor" },
  "url": "/authors/sam-rivera/"
}
```

- **Public:** the JSON-LD publishes a `Person` as the post's `author`
- **Account:** a person who can sign in also has `email`, `role`, and `identifier`, the user ID from the sign-in provider, on the same `Person`. Those fields are private. See [Public and private](public-and-private.md)
- **Role:** `role` refers to a `Role` row by its `@id`, like `{ "@id": "editor" }`
- **Guest author:** a `Person` without those private fields, who can't sign in

## Roles

Each account has one role, and the role decides what the person may do. The gateway's storage contract checks it on every operation, so nothing in the site, the editor, or an app can go around it.

Each role is a row of its own, a `Role` with a `roleName` and its `permissions`. Every site has three, with the fixed `@id`s `admin`, `editor`, and `writer`:

| Role | May |
| :--- | :--- |
| Admin | Everything: settings, the theme, apps, accounts, roles, and deleting for good |
| Editor | Write, publish, and archive all content, edit globals and promotions, and read messages |
| Writer | Write and save drafts of their own pages and posts. An editor or an admin publishes them |

### Permissions

A role is a set of permissions. Morpheme checks the permissions, not the role's name:

| Permission | Lets a person |
| :--- | :--- |
| `writeOwn` | Write and save their own pages and posts |
| `writeAll` | Write and save any content |
| `publish` | Publish, unpublish, and schedule content, and change a draft that has a publish time |
| `archive` | Archive and restore content |
| `delete` | Delete archived content for good |
| `globals` | Edit the header, menus, footer, promotions, layouts, and [templates](../develop/templates.md) |
| `messages` | Read and delete messages from forms |
| `settings` | Change the site's settings and theme |
| `apps` | Install, set up, and remove apps |
| `accounts` | Add accounts, and give them roles |
| `backups` | Make backups, and restore the site from one. See [Backups](../develop/backups.md) |

- **More roles:** come from an app, like a store app's shop manager who edits only products. The app can also limit a role to some content types, like `Product`
- **Apps' own permissions:** an app can add permissions for what it adds, like a booking app's `bookings`
- **Admin:** always has every permission, and a site always has at least one admin

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
