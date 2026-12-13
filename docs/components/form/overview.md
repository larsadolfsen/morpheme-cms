# Form

A form lets visitors send you a message, with the fields you choose

- A block of fields and a send button, built from Material 3's text field, checkbox, radio button, switch, slider, date picker, and time picker
- You choose the fields, so the form asks only for what the site needs
- Each sent form is saved as a private message, which only signed-in people with the right role can read
- Email is an app's job: with an SMTP app installed, each new message is sent by email too
- File upload is an app's job too: a form upload app adds a file field, and the files go to the site's [files](../../foundations/media.md) as private media

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Form | `Form` |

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

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and private fields
- [Text field](../text-field/overview.md), [Checkbox](../checkbox/overview.md), [Radio button](../radio-button/overview.md), [Switch](../switch/overview.md), [Slider](../slider/overview.md), [Date picker](../date-picker/overview.md), and [Time picker](../time-picker/overview.md), the components a form is built from

## What's missing

None.

## Open questions

None.
