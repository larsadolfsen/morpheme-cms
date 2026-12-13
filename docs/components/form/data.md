# Form

What a form stores, and how each sent form is saved as a message

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `f6k2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `Form` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The send button's text, like `Send` | schema.org, [Thing](https://schema.org/Thing) |
| `itemListElement` | The fields, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `componentType` | On the `ListItem`: the component that shows the field, like `OutlinedTextField`, `Checkbox`, `RadioButton`, `Switch`, `Slider`, `DockedDatePicker`, or `TimePicker` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the field, a `PropertyValueSpecification` | schema.org, [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) |
| `name` | On the `item`: the field's label, like `Email` | schema.org, [Thing](https://schema.org/Thing) |
| `valueName` | On the `item`: the answer's name in the message, like `email` | schema.org, [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) |
| `valueRequired` | On the `item`: `true` when the visitor must fill it in | schema.org, [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) |
| `valueMaxLength` | On the `item`: the longest answer, like `2000` | schema.org, [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) |
| `minValue`, `maxValue`, `stepValue` | On a slider's `item`: its range and step | schema.org, [PropertyValueSpecification](https://schema.org/PropertyValueSpecification) |
| `valueOptions` | On a radio button field's `item`: its choices, each with its own `@id` and its label in `name`, like `{ "@id": "o1m4", "name": "Morning" }`. The form shows one radio button for each | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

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

## Messages

Each sent form is a row of its own, a `Message`. It's private: the storage interface gives it only to signed-in people with the right role, and it's left out of every export and backup unless the site owner asks for it. Morpheme adds no encryption of its own: the storage service encrypts its data at rest.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `Message` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `Message` | schema.org, [Message](https://schema.org/Message) |
| `dateSent` | When the visitor sent it | schema.org, [Message](https://schema.org/Message) |
| `isPartOf` | The page the form is on, like `{ "@id": "p8x2k" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |
| `about` | The form, like `{ "@id": "f6k2" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |
| `additionalProperty` | The answers, each a `PropertyValue` with the field's `valueName` as its `name`, and the answer as its `value` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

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

The site setting `messagesKeptDays`, on the [`WebSite`](../../foundations/content-types.md#the-site-and-the-business), says how many days a message is kept, 365 by default. Older messages are deleted for good. Deleting one message in the editor deletes it for good too, so a visitor's data can be erased when they ask.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and private fields

## What's missing

None.

## Open questions

None.
