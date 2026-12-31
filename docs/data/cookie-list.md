# Cookie list

The site keeps one list of the cookies it uses, for the cookie banner and the cookie page

The list shows the cookies on the site:

- **Declared cookies:** the ones installed apps list in their [`cookies`](../apps/app-json.md), also when the cookie isn't active
- **Cookies a scanner finds:** the ones on the site that no app lists. A cookie scanner is [an app of its own](../apps/preinstalled/cookie-banner.md#what-it-doesnt-do). Without one, they aren't in the list
- **Cookies you add:** the ones you write in the list yourself

The list is one [global](globals.md), saved in the database. On GitHub, it's saved in files. Each cookie is a `ListItem` with its `name`. The rest is in its `additionalProperty`, as one `PropertyValue` for each fact:

| `name` of the `PropertyValue` | `value` |
| :--- | :--- |
| `provider` | Who sets the cookie |
| `purpose` | What the cookie is for |
| `duration` | How long it lasts, as text |
| `category` | `necessary`, `preferences`, `statistics`, `marketing`, or `targeting` |
| `app` | The id of the app that lists the cookie in its [`cookies`](../apps/app-json.md). Left out for a cookie you or a scanner added |
| `new` | `true` for a cookie a scanner added, until you approve it. The list shows the cookie before you approve it too, and the editor marks it as new |

The list, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "cookieList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "k2m4",
      "position": 1,
      "name": "_ga",
      "additionalProperty": [
        { "@type": "PropertyValue", "@id": "q7r1", "name": "provider", "value": "Example Analytics" },
        { "@type": "PropertyValue", "@id": "q7r2", "name": "purpose", "value": "Tells one visitor from another" },
        { "@type": "PropertyValue", "@id": "q7r3", "name": "duration", "value": "2 years" },
        { "@type": "PropertyValue", "@id": "q7r4", "name": "category", "value": "statistics" }
      ]
    }
  ]
}
```

- **Installing an app:** adds the cookies it lists. Removing the app takes them out again
- **Updating an app:** changes its cookies in the list to match what the app lists now: the purpose, the duration, and the category too. What you changed in one of them yourself is replaced. Cookies you or a scanner added stay as they are
- **Reading it from an app:** on a site with a database, every app's server code reads the published list with [`gateway.storage.get({ id: 'cookieList' })`](reading-and-saving.md#reading-from-an-app), without listing it in `permissions`, because every visitor can see it. An app that lists `get` for `ItemList` also gets changes that aren't published yet. No app can save the list
- **On GitHub:** each cookie is a file in `src/data/cookie-list/`. The file's name is the cookie's `@id`, and its keys are `name` and the names in the table

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
