# Email contract

The site and your app send email through the service the site has chosen

This app confirms a booking by email:

```ts
import { gateway } from '@morphemecms/cms/gateway'

await gateway.email.send({
  to: booking.email,
  subject: 'Your booking is confirmed',
  text: 'See you on Friday at 10:00.',
})
```

## What gets sent

- **By the core, Morpheme itself:** one kind of email, a note for each new form message. It goes to the addresses the admin sets in the email sender's settings
- **By an app:** its own email, like a booking's confirmation, with `gateway.email.send`. It takes `to`, `subject`, `text`, and optional `html` and `replyTo`. The app needs the [`email` permission](../apps/permissions.md#permissions)
- **Not bulk mail:** a newsletter, for example, is an app's own job, through its own connector

## An email sender

An app with the job `email-sender` connects the site to a service that sends email, like a transactional email API. It runs no code on the site: the email contract, the gateway's fixed way to send email, sends each email for it.

The `emailSender` field has three parts:

| Part | Holds |
| :--- | :--- |
| `hosts` | Every host the core may call for this app |
| `auth` | How the admin connects: `oauth2` or `credentials`, as for a [backup destination](backup.md#a-backup-destination) |
| `send` | One request template, a description of the request that sends an email |

The request template may use only these values:

| Value | Holds |
| :--- | :--- |
| `{from}` | The site's own address |
| `{to}` | For the core's note, the email sender's `notify` setting. For an app's email, its `to` |
| `{replyTo}` | The visitor's address |
| `{subject}` | The email's subject |
| `{text}`, `{html}` | The email's text, plain and as HTML |
| `{token}` | The token that connects the service |

The `app.json` of an email sender:

```json
{
  "name": "Example mail",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "mail",
  "description": "Sends the site's email through Example mail.",
  "job": "email-sender",
  "settings": [
    { "name": "token", "label": "API token", "secret": true },
    { "name": "notify", "label": "Send new messages to" }
  ],
  "emailSender": {
    "hosts": ["api.mail.example.com"],
    "auth": { "type": "credentials", "fields": ["token"] },
    "send": {
      "method": "POST",
      "url": "https://api.mail.example.com/v1/send",
      "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
      "body": "{\"from\":\"{from}\",\"to\":\"{to}\",\"reply_to\":\"{replyTo}\",\"subject\":\"{subject}\",\"text\":\"{text}\"}"
    }
  }
}
```

- **One at a time:** a site has one email sender. Without one, the site sends no email. New messages are then only kept as private messages, which people with the `messages` permission read in the editor
- **Values are escaped:** Morpheme puts each value into the request template as data, so a visitor's message can't change the request
- **No visitor address as sender:** `{from}` is always the site's own address and `{replyTo}` the visitor's, so a form can't send mail as someone else
- **At install:** the editor lists the app's hosts, and says it sends the text of every form message and every app's email to them. Morpheme shows the permissions and takes no responsibility for the platform
- **When a send fails:** it's tried again. The message is kept as a private message whether the email was sent or not

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
