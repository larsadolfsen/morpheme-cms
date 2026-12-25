# Widgets from an app

Your app adds widgets to the editor's start screen

An app can add widgets to the editor's start screen. Its `editor.ts` lists each one under `widgets`:

| Field | Holds |
| :--- | :--- |
| `label`, `hint`, `icon` | What the person sees when they add the widget |
| `size` | `small` for one cell of the grid, square on a phone and twice as wide from a medium window, or `full` (default) for the whole width |
| `settings` | The fields a person sets when they add the widget, like an app's settings |
| `component` | Draws the widget's content |

The editor draws the widget's [outlined card](../components/card/outlined.md), so every widget has the same corners, spacing and colors. The component draws only the content: a title, one fact in a large type size, and the one action that comes next as a [button](../components/button/overview.md), not a text link. A widget shows the site's own data. It never shows advertising: no ads, no sponsored content, and no promotion of the app, its publisher, or anyone else. Each person decides which widgets their start screen has, and in which order.

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
