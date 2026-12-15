# Form

A form lets visitors send you a message, with the fields you choose

- A block of fields and a send button, built from Material 3's text field, checkbox, radio button, switch, slider, date picker, and time picker
- You choose the fields, so the form asks only for what the site needs
- Each sent form is saved as a private message, which only signed-in people with the right role can read
- Email is an app's job: with an [email sender](../../develop/apps.md#an-email-sender) app installed, each new message is sent by email too
- File upload is an app's job too: a form upload app adds a file field, and the files go to the site's [files](../../foundations/media.md) as private media

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Form | `Form` |

## When to use a form

1. Use a form when visitors should send you something, like a message, a booking request, or a sign-up
2. Use a [button](../button/overview.md) with a link for a contact the visitor makes on their own, like an email address or a phone number
3. Use a [text field](../text-field/overview.md) alone only inside a form, because a field with no send button sends nothing

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Fields | `itemListElement` | One component for each entry, chosen by its `componentType` |
| Label | `name` on each `item` | The field's label |
| Privacy notice | None | A line of text with a link to the privacy policy |
| Send button | `name` | A filled button |

## Where Morpheme uses it

- **Site:** A form block in a page, like a contact form or a sign-up form. A notice under the fields says what happens to the visitor's data, with a link to the privacy policy.
- **Editor:** The **Messages** screen lists the site's messages newest first, each with its date, its page, its first answer, and a mark if it's unread. Open one to see all its answers, and delete it when a visitor asks you to.

## File upload

An app with the job `form-upload` adds a file field to the form:

- **Where files go:** to the site's [files](../../foundations/media.md), through the storage interface's `upload`, as private media that only people with the `messages` permission can open
- **Linked:** each file belongs to its `Message`, and is deleted with it after the site's `messagesKeptDays`
- **Limits:** the largest file size and the file types allowed are the app's settings

## Add a form

1. In the editor, open the insert menu and choose **Form**
2. Add the fields you need, and choose each one's label and whether it's required
3. Choose the text of the send button

To add one from code or AI, save a block with `componentType` set to `Form`. See [Data](data.md).

## Example

A contact form with two fields, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "f6k2",
  "componentType": "Form",
  "name": "Send",
  "itemListElement": [
    { "@type": "ListItem", "@id": "q1n4", "position": 1, "componentType": "OutlinedTextField",
      "item": { "@type": "PropertyValueSpecification", "name": "Email", "valueName": "email", "valueRequired": true } },
    { "@type": "ListItem", "@id": "q2h8", "position": 2, "componentType": "OutlinedTextField",
      "item": { "@type": "PropertyValueSpecification", "name": "Message", "valueName": "message", "valueRequired": true, "valueMaxLength": 2000 } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and private fields
- [Text field](../text-field/overview.md), [Checkbox](../checkbox/overview.md), [Radio button](../radio-button/overview.md), [Switch](../switch/overview.md), [Slider](../slider/overview.md), [Date picker](../date-picker/overview.md), and [Time picker](../time-picker/overview.md), the components a form is built from

## What's missing

None.

## Open questions

None.
