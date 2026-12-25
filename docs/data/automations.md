# Automations

An automation, like an AI that writes posts, has an account and a token of its own

An automation is a script, a scheduled job, or an assistant that works without a person at the keyboard. It has an account of its own, a `SoftwareApplication` row, so its changes carry its name and a lost token never costs a person's access:

```json
{
  "@type": "SoftwareApplication",
  "@id": "a7m2",
  "name": "Nightly price sync",
  "role": { "@id": "writer" },
  "expires": "2027-03-01"
}
```

- **Private:** `role`, `expires`, and `tokenHash`, the hash of its access token, are private, like a person's `email`. See [Public and private](public-and-private.md)
- **Made by:** a person with the `accounts` permission, who chooses the name, the role, and the expiry. Morpheme shows the token once, and keeps only its hash
- **Expiry:** required, and at most one year ahead. Morpheme's choice. An expired token stops working, and an Admin replaces it under the same account, so the history keeps one name
- **Role:** one of the site's roles, with a limit: an automation never holds `accounts`, `apps`, `backups`, `settings`, or `delete`, so a stolen token can't take over the site, change its code, or delete anything for good. Morpheme's choice
- **Where it works:** only on its own site's MCP server, as the account of its role. Another site, even one of the same owner, doesn't accept it
- **In history:** a revision's `saved_by` holds the automation's `@id`, so the editor shows who changed what
- **No sign-in:** an automation doesn't use the [auth contract](../gateway/auth.md#the-auth-contract). It sends its token as `Authorization: Bearer`, and the CMS checks the hash, the expiry, and the role on every call
- **Removing it:** an Admin deletes the account, and its token stops working at once. Its revisions stay

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
