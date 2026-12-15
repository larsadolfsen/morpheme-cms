# Radio button

What a radio button stores and reads: its names, values, and fields

A radio button is one choice of a form field with `componentType: RadioButton`. The field's `item` stores its choices, and the sent message stores the one the visitor picked.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `componentType` | `ListItem` | Text | Yes | `RadioButton` |
| `valueName` | `item` | Text | Yes | The answer's name in the message, like `time` |
| `valueOptions` | `item` | List of options | Yes | The choices, each with its own `@id` and its label in `name`. The form shows one radio button for each |

See [Form](../form/data.md) for the full field and an example.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Form](../form/data.md), for the field that holds the choices

## What's missing

None.

## Open questions

None.
