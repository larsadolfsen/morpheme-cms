# Templates from an app

Your app adds templates, blocks saved to reuse, like opening hours or a call to action

An app adds a [template](../develop/templates.md) with a file in `templates/`: the template's `name` and `text`, and the blocks its `::block` lines place, each with a local `@id`:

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

- **On install:** the site makes the template and its blocks as rows, with `@id`s its database assigns, and rewrites the `::block` lines to match. The install shows what the app adds, like its blocks and layouts
- **Then the site's own:** an installed template is an ordinary template. A person places it, and changes it only here or everywhere, and an update of the app never overwrites it. A new version's new template is added. Archiving the app marks the copies of its templates and the app's blocks inside any template, so they show nothing until it's restored. A template of the app with no copies is archived with the app, like the rest of its content
- **Its blocks:** a template's blocks may be the app's own blocks or any other block. The app names the blocks it needs in `requires` when they come from another app
- **Same for every app:** Morpheme's own apps use `templates/` like any other, with no extra permission and no other path
- **Themes too:** a theme can ship templates the same way. See [Themes](../develop/themes.md#templates-from-a-theme)

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
