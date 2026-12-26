# Automations

An automation, like an AI that writes posts, has an account and a token of its own

An automation is a script, a scheduled job, or an assistant that works without a person at the keyboard. It has its own account, so its changes carry its name, and a lost token never costs a person's access. The account is a `SoftwareApplication` row:

```json
{
  "@type": "SoftwareApplication",
  "@id": "a7m2",
  "name": "Nightly price sync",
  "role": { "@id": "writer" },
  "expires": "2027-03-01"
}
```

## The account

- **Who makes it:** a person with the `accounts` permission. They choose the name, the role, and the expiry date
- **The token:** the secret the automation sends with each call, to show who it is. Morpheme shows it once, and keeps only its hash, a code that can check the token but not show it
- **Private:** `role`, `expires`, and `tokenHash`, the hash of the token, are private, like a person's `email`. See [Public and private](public-and-private.md)
- **Expiry:** required, and at most one year ahead. This is Morpheme's choice. An expired token stops working. An Admin replaces it under the same account, so the history keeps one name
- **In history:** a revision's `saved_by` holds the automation's `@id`, so the editor shows who changed what
- **Removing it:** an Admin deletes the account, and its token stops working at once. Its revisions stay

## What it may do

- **Role:** one of the site's roles, but never with `accounts`, `apps`, `backups`, `settings`, or `delete`. So a stolen token can't take over the site, change its code, or delete anything for good. This is Morpheme's choice
- **Where it works:** only on its own site's MCP server, as the account of its role. Another site doesn't accept it, even one with the same owner
- **No sign-in:** it doesn't use the [auth contract](../gateway/auth.md#the-auth-contract). It sends its token as `Authorization: Bearer`, and the CMS checks the hash, the expiry, and the role on every call

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
