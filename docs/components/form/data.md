# Form

What a form stores, and how each sent form is saved as a message

## Block and fields

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `f6k2`. Never changes. It's also the `id` column |
| `componentType` | Block | Text | Yes | `Form` |
| `name` | Block | Text | Yes | The send button's text, like `Send` |
| `itemListElement` | Block | List of `ListItem` | Yes | The fields, in order. Each has its own `@id`, its `position`, and its `item` |
| `componentType` | `ListItem` | Text | Yes | The component that shows the field: `OutlinedTextField`, `Checkbox`, `RadioButton`, `Switch`, `Slider`, `DockedDatePicker`, or `TimePicker` |
| `item` | `ListItem` | `PropertyValueSpecification` | Yes | The field |
| `name` | `item` | Text | Yes | The field's label, like `Email` |
| `valueName` | `item` | Text | Yes | The answer's name in the message, like `email` |
| `valueRequired` | `item` | Boolean | No | `true` when the visitor must fill it in |
| `valueMaxLength` | `item` | Number | No | The longest answer, like `2000` |
| `minValue`, `maxValue`, `stepValue` | `item` | Number | No | On a slider: its range and step |
| `valueOptions` | `item` | List of options | Yes, for a radio button | The choices, each with its own `@id` and its label in `name`, like `{ "@id": "o1m4", "name": "Morning" }`. The form shows one radio button for each |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) on schema.org.

## Example

A contact form with three fields, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "f6k2",
  "componentType": "Form",
  "name": "Send",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q1n4",
      "position": 1,
      "componentType": "OutlinedTextField",
      "item": {
        "@type": "PropertyValueSpecification",
        "name": "Email",
        "valueName": "email",
        "valueRequired": true
      }
    },
    {
      "@type": "ListItem",
      "@id": "q2h8",
      "position": 2,
      "componentType": "OutlinedTextField",
      "item": {
        "@type": "PropertyValueSpecification",
        "name": "Message",
        "valueName": "message",
        "valueRequired": true,
        "valueMaxLength": 2000
      }
    },
    {
      "@type": "ListItem",
      "@id": "q3c5",
      "position": 3,
      "componentType": "DockedDatePicker",
      "item": {
        "@type": "PropertyValueSpecification",
        "name": "Preferred date",
        "valueName": "date"
      }
    },
    {
      "@type": "ListItem",
      "@id": "q4r8",
      "position": 4,
      "componentType": "RadioButton",
      "item": {
        "@type": "PropertyValueSpecification",
        "name": "Which time suits you?",
        "valueName": "time",
        "valueRequired": true,
        "valueOptions": [
          { "@id": "o1m4", "name": "Morning" },
          { "@id": "o2a7", "name": "Afternoon" },
          { "@id": "o3e2", "name": "Evening" }
        ]
      }
    }
  ]
}
```

## Autofill and codes

The `valueName` of a field is its answer's name in the message, and when it is one of the browser's autofill names, the site also gives the field the matching `autocomplete`, `type`, and `inputmode`. A visitor's browser then fills it in, and a phone offers the code it received.

| `valueName` | `autocomplete` | `type` and `inputmode` |
| :--- | :--- | :--- |
| `name` | `name` | `text` |
| `email` | `email` | `email` |
| `tel` | `tel` | `tel` |
| `street-address`, `postal-code`, `address-level2`, `country` | The same name | `text` |
| `one-time-code` | `one-time-code` | `text`, `inputmode="numeric"`, and the form's `maxLength` for the code |
| `current-password`, `new-password` | The same name | `password` |

- **Any other name:** the field has `autocomplete="off"` only when it is a spam trap, and otherwise no `autocomplete` at all
- **When errors show:** after the visitor has used the field, and for every wrong field when the form is sent. See [Accessibility](accessibility.md)
- **Enter:** in a one-line field, Enter sends the form, but not while an input method editor is composing text, so a visitor typing Japanese or Chinese doesn't send half a word
- **Code field:** a field with `one-time-code` takes the whole code in one box and shows no spinner or stepper

## Messages

Each sent form is a row of its own, a `Message`. It's private: the gateway's storage contract gives it only to signed-in people with the right role, and it's left out of every export and backup unless the site owner asks for it. Morpheme adds no encryption of its own: the storage service encrypts its data at rest.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Message | Text | Yes | `Message` |
| `@type` | Message | Text | Yes | `Message` |
| `dateSent` | Message | Date and time | Yes | When the visitor sent it |
| `isPartOf` | Message | Reference | Yes | The page the form is on, like `{ "@id": "p8x2k" }` |
| `about` | Message | Reference | Yes | The form, like `{ "@id": "f6k2" }` |
| `additionalProperty` | Message | List of `PropertyValue` | Yes | The answers. Each has the field's `valueName` as its `name`, and the answer as its `value` |

See [Message](https://schema.org/Message) and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

A message, as JSON in the `data` column of its row:

```json
{
  "@type": "Message",
  "@id": "m9t4",
  "dateSent": "2026-12-13T09:12:00Z",
  "isPartOf": { "@id": "p8x2k" },
  "about": { "@id": "f6k2" },
  "additionalProperty": [
    { "@type": "PropertyValue", "@id": "v1e8", "name": "email", "value": "visitor@example.com" },
    { "@type": "PropertyValue", "@id": "v2m3", "name": "message", "value": "Do you have a table for four on Friday?" },
    { "@type": "PropertyValue", "@id": "v3d6", "name": "date", "value": "2026-12-18" }
  ]
}
```

The site setting `messagesKeptDays`, on the [`WebSite`](../../data/globals.md#the-site-and-the-business), says how many days a message is kept, 365 by default. Older messages are deleted for good. Deleting one message in the editor deletes it for good too, so a visitor's data can be erased when they ask.

## Newsletter sign-up

A newsletter sign-up is a form with one email field and one required checkbox for consent, and its block has `potentialAction` with `@type` `SubscribeAction`. The insert menu offers it as **Newsletter**.

```json
{
  "@type": "ItemList",
  "@id": "n3v6",
  "componentType": "Form",
  "name": "Subscribe",
  "potentialAction": { "@type": "SubscribeAction" },
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "n3v7",
      "position": 1,
      "componentType": "OutlinedTextField",
      "item": { "@type": "PropertyValueSpecification", "name": "Email", "valueName": "email", "valueRequired": true }
    },
    {
      "@type": "ListItem",
      "@id": "n3v8",
      "position": 2,
      "componentType": "Checkbox",
      "item": { "@type": "PropertyValueSpecification", "name": "Send me the newsletter", "valueName": "consent", "valueRequired": true }
    }
  ]
}
```

- **Core:** a sign-up is stored as a `Message`, like any form, and the visitor sees the confirmation text of the form
- **The list:** the core keeps no mailing list and sends no email. A mailing-list app, a [connector](../../apps/permissions.md#roles), sends each new message from a `SubscribeAction` form to its service
- **Consent:** the checkbox isn't ticked in advance, and the form can't be sent without it

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and private fields

## What's missing

None.

## Open questions

None.
