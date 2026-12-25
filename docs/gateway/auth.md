# Auth contract

People sign in through a provider you choose, and Morpheme never keeps a password

## The auth contract

People sign in to the editor and the MCP server only through the auth contract. A proven provider checks who they are, and Morpheme never keeps passwords. Morpheme defines the operations, and a sign-in app fills them in for each provider:

| Operation | Does |
| :--- | :--- |
| `start` | Sends the person to the provider to sign in |
| `finish` | Takes the provider's answer, and returns the provider's user ID and the person's email |
| `signOut` | Ends the session |

- **Morpheme keeps the rest:** it finds the `Person` whose `identifier` is the provider's user ID, and that person's `role` decides what they may do. See [Roles](../develop/content-types.md#roles)
- **Session:** a cookie that only the CMS's server side can read, so the browser never holds the provider's token
- **Providers:** a developer adds a sign-in option, like GitHub, Google, or passkeys, by writing an app that fills in this contract, and nothing else in the CMS changes
- **Passkeys:** a provider can check a passkey instead of sending the person elsewhere. Its `start` asks the browser for the passkey, and its `finish` returns the passkey's user ID and the person's email, so roles work the same
- **Not for automations:** a script or a scheduled job uses an access token and never signs in. See [Automations](../develop/content-types.md#automations)
- **Choosing the provider:** the site's `src/site/config.ts` names it, like `signIn: 'github'`, next to its host and storage services. The provider doesn't depend on the host, so any provider works on any cloud

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
