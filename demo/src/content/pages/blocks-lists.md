---
id: xsvm4
title: "Lists"
description: "Lists and expanding lists, in the Plain and the Segmented design, and expanding lists marked as a FAQ, shown live."
path: "/blocks/lists/"
seoTitle: "Lists | Morpheme"
seoDescription: "Lists and expanding lists, in the Plain and the Segmented design, and expanding lists marked as a FAQ, shown live."
---

# Lists

Drawn by the List component: the List and Expandable list blocks, each in the Plain and the Segmented design, and an Expandable list marked as a FAQ. The check list is a type, on the Type page.

[All blocks](/blocks/)

## List

### Plain design

Rows under each other, as your theme draws a list. A row can have an icon, a text and a page. A List or an Expandable list can also take its rows from an existing list, such as the blog or the testimonials, instead of typed rows.

:::block{#imbnq}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "rfq47",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Scheduled",
        "description": "Publishes on its own at the time you pick."
      }
    },
    {
      "@type": "ListItem",
      "@id": "z75vy",
      "position": 2,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "Draft",
        "description": "Stays in the editor until you publish it."
      }
    },
    {
      "@type": "ListItem",
      "@id": "vnr5g",
      "position": 3,
      "icon": "door_open",
      "item": {
        "@type": "Thing",
        "name": "Hidden",
        "description": "Opens at its address but stays off Google."
      }
    }
  ]
}
:::

### Segmented design

Each row on its own surface, with a small gap between the rows (the segmented list of Material 3).

:::block{#kc6bi}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "b5emv",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Monday to Friday",
        "description": "9 am to 5 pm"
      }
    },
    {
      "@type": "ListItem",
      "@id": "haar2",
      "position": 2,
      "icon": "coffee",
      "item": {
        "@type": "Thing",
        "name": "Saturday",
        "description": "10 am to 2 pm"
      }
    },
    {
      "@type": "ListItem",
      "@id": "m7cdl",
      "position": 3,
      "icon": "door_open",
      "item": {
        "@type": "Thing",
        "name": "Sunday",
        "description": "Closed"
      }
    }
  ]
}
:::

## List in columns

An item is as wide as the page. Items per row puts more of them side by side when there's room.

:::block{#mevrw}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s1ch0",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Scheduled",
        "description": "Publishes on its own at the time you pick."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ncj3e",
      "position": 2,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "Draft",
        "description": "Stays in the editor until you publish it."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ajokh",
      "position": 3,
      "icon": "door_open",
      "item": {
        "@type": "Thing",
        "name": "Hidden",
        "description": "Opens at its address but stays off Google."
      }
    }
  ],
  "columnSpan": 4
}
:::

### Segmented design in columns

:::block{#v3hyc}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q7wzd",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Scheduled",
        "description": "Publishes on its own at the time you pick."
      }
    },
    {
      "@type": "ListItem",
      "@id": "x4rfk",
      "position": 2,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "Draft",
        "description": "Stays in the editor until you publish it. You can change it as often as you like, and nothing shows on the site."
      }
    },
    {
      "@type": "ListItem",
      "@id": "e9tbn",
      "position": 3,
      "icon": "door_open",
      "item": {
        "@type": "Thing",
        "name": "Hidden",
        "description": "Opens at its address but stays off Google."
      }
    }
  ],
  "columnSpan": 4
}
:::

## List with links

:::block{#ekv20}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "vkiva",
      "position": 1,
      "icon": "menu_book",
      "item": {
        "@type": "Thing",
        "name": "Blocks",
        "description": "Every block a page can be built from.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "fyv59",
      "position": 2,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "App store",
        "description": "Apps and themes you install with one tap.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "qxof1",
      "position": 3,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "About",
        "description": "What the editor is built on.",
        "url": "#"
      }
    }
  ]
}
:::

## List from the blog

:::block{#jbjvq}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "source": "posts",
  "numberOfItems": 3
}
:::

## List with a row limit

With `Maximum rows`, only the first rows show and a text button shows the rest.

:::block{#idu9h}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mc3f0",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Row 1",
        "description": "A short text about row 1."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rnhda",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Row 2",
        "description": "A short text about row 2."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rx84r",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Row 3",
        "description": "A short text about row 3."
      }
    },
    {
      "@type": "ListItem",
      "@id": "v0l9i",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Row 4",
        "description": "A short text about row 4."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rzssb",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Row 5",
        "description": "A short text about row 5."
      }
    },
    {
      "@type": "ListItem",
      "@id": "uopal",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "Row 6",
        "description": "A short text about row 6."
      }
    }
  ],
  "numberOfItemsShown": 3,
  "button": "See all",
  "buttonHref": "/blocks/"
}
:::

## List with avatars

An avatar shows the row's image, or the first letter of its heading when the row has none.

### Plain design

:::block{#gchoi}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "zbgha",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "hy5wt",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "gnkzo",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Moon",
        "description": "Shows its letter, as it has no image."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ndhlk",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Shows its letter too."
      }
    }
  ],
  "listMedia": "Avatar"
}
:::

### Segmented design

:::block{#kjbu3}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "rmqmu",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "eompx",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ufm4k",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Moon",
        "description": "Shows its letter, as it has no image."
      }
    },
    {
      "@type": "ListItem",
      "@id": "egya5",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Shows its letter too."
      }
    }
  ],
  "listMedia": "Avatar"
}
:::

## List with images

A square or a landscape image leads each row.

### Square image, Plain design

:::block{#xtxf5}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "af17m",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "fh7ld",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "listMedia": "Image"
}
:::

### Landscape image, Plain design

:::block{#wbv5u}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "shoxm",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "lxl21",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "listMedia": "Video"
}
:::

### Square image, Segmented design

:::block{#xcc36}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "pybra",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "zfz52",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "listMedia": "Image"
}
:::

### Landscape image, Segmented design

:::block{#fnyq4}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "seix1",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "pgqsy",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "listMedia": "Video"
}
:::

## Expandable list with avatars

An avatar shows the row's image, or the first letter of its heading when the row has none.

### Plain design

:::block{#ysb5l}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "yk86s",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "n4vty",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "y14qe",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Moon",
        "description": "Shows its letter, as it has no image."
      }
    },
    {
      "@type": "ListItem",
      "@id": "jhkov",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Shows its letter too."
      }
    }
  ],
  "leading": "avatar"
}
:::

### Segmented design

:::block{#lb7f7}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "aarn9",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ufkvx",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "w748t",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Moon",
        "description": "Shows its letter, as it has no image."
      }
    },
    {
      "@type": "ListItem",
      "@id": "q3ief",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Shows its letter too."
      }
    }
  ],
  "leading": "avatar"
}
:::

## Expandable list with images

A square or a landscape image leads each row.

### Square image, Plain design

:::block{#xm5yb}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "zjdzs",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "fxmvd",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "leading": "square"
}
:::

### Landscape image, Plain design

:::block{#aebk1}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "j03iy",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "st5om",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "leading": "landscape"
}
:::

### Square image, Segmented design

:::block{#r5020}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "qadsn",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "rh5l1",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "leading": "square"
}
:::

### Landscape image, Segmented design

:::block{#o7t6w}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "n8elz",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "The nearest large galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "A spiral galaxy in the night sky"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "qrwxs",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth",
        "description": "Our planet, seen from space.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "The Earth from space"
        }
      }
    }
  ],
  "leading": "landscape"
}
:::

## List with links, Segmented design

:::block{#mz7g6}
{
  "@type": "ItemList",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "j8s59",
      "position": 1,
      "icon": "menu_book",
      "item": {
        "@type": "Thing",
        "name": "Blocks",
        "description": "Every block a page can be built from.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "pk52b",
      "position": 2,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "App store",
        "description": "Apps and themes you install with one tap.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "f99mr",
      "position": 3,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "About",
        "description": "What the editor is built on.",
        "url": "#"
      }
    }
  ]
}
:::

## Expandable list

### Plain design

Rows that fold out with a text and a link, with a text button under the last row. A row with a page and no text shows the beginning of the page.

:::block{#dtkpq}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "yttg6",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Opening hours",
        "description": "Monday to Friday, 9 am to 5 pm.\n\nSaturday, 10 am to 2 pm."
      }
    },
    {
      "@type": "ListItem",
      "@id": "z21c1",
      "position": 2,
      "icon": "location_on",
      "item": {
        "@type": "Thing",
        "name": "Where to find us",
        "description": "Ground floor, next to the station.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "pivug",
      "position": 3,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "Good to know",
        "description": "Bring your booking number."
      }
    }
  ]
}
:::

### Segmented design

:::block{#kine8}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "h65ul",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Opening hours",
        "description": "Monday to Friday, 9 am to 5 pm.\n\nSaturday, 10 am to 2 pm."
      }
    },
    {
      "@type": "ListItem",
      "@id": "oonpy",
      "position": 2,
      "icon": "location_on",
      "item": {
        "@type": "Thing",
        "name": "Where to find us",
        "description": "Ground floor, next to the station.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "zlkug",
      "position": 3,
      "icon": "info",
      "item": {
        "@type": "Thing",
        "name": "Good to know",
        "description": "Bring your booking number."
      }
    }
  ],
  "button": "See all",
  "buttonHref": "/blocks/",
  "only": true
}
:::

## Expandable list with page links

### Plain design

:::block{#nboeb}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "yyaz4",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Blocks",
        "description": "Every block a page can be built from.",
        "url": "/blocks/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "lnfwt",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "About",
        "url": "/about/"
      }
    }
  ]
}
:::

### Segmented design

:::block{#t54vo}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "bbrkw",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Blocks",
        "description": "Every block a page can be built from.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "iva33",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "App store",
        "description": "Apps and themes you install with one tap.",
        "url": "#",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "z208m",
            "name": "Get started",
            "target": "#"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "feidz",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Morpheme",
        "description": "What the editor is built on.",
        "url": "#"
      }
    }
  ]
}
:::

## Expandable list with a row limit

With `Maximum rows`, only the first rows show and a text button shows the rest.

### Plain design

:::block{#r6ncy}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ywmv1",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Question 1",
        "description": "A short answer for question 1."
      }
    },
    {
      "@type": "ListItem",
      "@id": "vdq5b",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Question 2",
        "description": "A short answer for question 2."
      }
    },
    {
      "@type": "ListItem",
      "@id": "qneex",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Question 3",
        "description": "A short answer for question 3."
      }
    },
    {
      "@type": "ListItem",
      "@id": "hu7oc",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Question 4",
        "description": "A short answer for question 4."
      }
    },
    {
      "@type": "ListItem",
      "@id": "tijpr",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Question 5",
        "description": "A short answer for question 5."
      }
    },
    {
      "@type": "ListItem",
      "@id": "e6mt5",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "Question 6",
        "description": "A short answer for question 6."
      }
    },
    {
      "@type": "ListItem",
      "@id": "fakc1",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Question 7",
        "description": "A short answer for question 7."
      }
    },
    {
      "@type": "ListItem",
      "@id": "e0o28",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Question 8",
        "description": "A short answer for question 8."
      }
    }
  ],
  "maxRows": 5,
  "button": "See all",
  "buttonHref": "/blocks/",
  "only": true
}
:::

### Segmented design

:::block{#p7ci0}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ngogu",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Question 1",
        "description": "A short answer for question 1."
      }
    },
    {
      "@type": "ListItem",
      "@id": "z9z9m",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Question 2",
        "description": "A short answer for question 2."
      }
    },
    {
      "@type": "ListItem",
      "@id": "fn8ip",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Question 3",
        "description": "A short answer for question 3."
      }
    },
    {
      "@type": "ListItem",
      "@id": "qhpr4",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Question 4",
        "description": "A short answer for question 4."
      }
    },
    {
      "@type": "ListItem",
      "@id": "huh22",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Question 5",
        "description": "A short answer for question 5."
      }
    },
    {
      "@type": "ListItem",
      "@id": "v55tw",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "Question 6",
        "description": "A short answer for question 6."
      }
    },
    {
      "@type": "ListItem",
      "@id": "p6l8f",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Question 7",
        "description": "A short answer for question 7."
      }
    },
    {
      "@type": "ListItem",
      "@id": "glt1h",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Question 8",
        "description": "A short answer for question 8."
      }
    }
  ],
  "maxRows": 5,
  "button": "See all",
  "buttonHref": "/blocks/",
  "only": true
}
:::

## Expandable list from the blog posts

### Plain design

:::block{#fb95e}
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "source": "posts",
  "numberOfItems": 3,
  "button": "Show all"
}
:::

### Segmented design

:::block{#xsydd}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "source": "posts",
  "numberOfItems": 3,
  "button": "Show all"
}
:::

## Expandable list as a FAQ

With `Mark as FAQ` the rows are questions and answers, ready for Google to show in search results. An answer can have bold, italic, links and lists.

:::block{#pna5q}
{
  "@type": "ItemList",
  "componentType": "SegmentedExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ak0el",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Can I use a block more than once on a page?",
        "description": "Yes. Each copy has its own content."
      }
    },
    {
      "@type": "ListItem",
      "@id": "evgoz",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Can I turn a block off?",
        "description": "Yes, under Block settings. It can’t be added again until you turn it back on."
      }
    }
  ],
  "faq": true
}
:::
