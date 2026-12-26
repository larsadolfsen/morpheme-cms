# Templates from an app

Your app adds templates, blocks saved to reuse, like opening hours or a call to action

An app adds a [template](../develop/templates.md) with a file in `templates/`:

```json
{
  "name": "Opening hours",
  "text": "## Opening hours\n\n::block{#hours}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "hours",
      "componentType": "StandardList",
      "itemListElement": [
        { "@type": "ListItem", "@id": "mon", "item": { "@type": "Thing", "name": "Monday", "description": "9 to 17" } }
      ]
    }
  ]
}
```

| Field | Holds |
| :--- | :--- |
| `name` | The template's name |
| `text` | The template's text, with a `::block` line for each block it places |
| `blocks` | The blocks those lines place, each with a local `@id` |

- **Its blocks:** they can be the app's own blocks or any other block. When blocks it needs come from another app, the app names them in `requires`
- **Same for every app:** Morpheme's own apps use `templates/` like any other, with no extra permission and no other path
- **Themes too:** a theme can ship templates the same way. See [Themes](../develop/themes.md#templates-from-a-theme)

## When the app is installed

The site saves the template and its blocks as rows. Its database gives them new `@id`s, and the `::block` lines are rewritten to match. The install shows what the app adds, like its blocks and layouts.

From then on it's an ordinary template that belongs to the site. A person places it, and changes it only here or everywhere.

## When the app is updated

- **Templates the site has:** an update never overwrites them
- **New templates:** a new template in the new version is added

## When the app is archived

- **In use:** the copies of its templates, and the app's blocks inside any template, are marked. They show nothing until the app is restored
- **Not in use:** a template of the app with no copies is archived with the app, like the rest of its content

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
