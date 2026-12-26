# Cookie list

The site keeps one list of the cookies it uses, for the cookie banner and the cookie page

The cookies the site sets are one global. Each cookie is a `ListItem` with its `name`, and its `additionalProperty` holds the rest:

| `name` of the `PropertyValue` | `value` |
| :--- | :--- |
| `provider` | Who sets the cookie |
| `purpose` | What the cookie is for |
| `duration` | How long it lasts, as text |
| `category` | `necessary`, `preferences`, `statistics`, `marketing`, or `targeting` |
| `app` | The id of the app that lists the cookie in its [`cookies`](../apps/app-json.md), left out for one you or a scanner added |
| `new` | `true` while a cookie a scanner added waits for your approval |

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

- **Installing an app:** adds the cookies it lists, and removing the app takes them out again
- **On GitHub:** each cookie is a file in `src/data/cookie-list/` with `name` and these names as its keys, and the file's name is the cookie's `@id`

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
