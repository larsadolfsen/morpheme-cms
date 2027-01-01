---
id: oioft
title: "Cards"
description: "Cards, shown live."
path: "/blocks/cards/"
seoTitle: "Cards | Morpheme"
seoDescription: "Cards, shown live."
---

# Cards

Drawn by the Card component: the Cards block.

[All blocks](/blocks/)

## Cards with icons

Group related ideas with an icon, a photo or just text, each linking to a page if you like.

:::block{#fomsw}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s0pba",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "With an icon",
        "description": "Icons come from the icon pack you choose under Appearance."
      }
    },
    {
      "@type": "ListItem",
      "@id": "auacr",
      "position": 2,
      "icon": "favorite",
      "iconColor": "tertiary",
      "item": {
        "@type": "Thing",
        "name": "On a surface",
        "disambiguatingDescription": "Outlined, Filled or Elevated",
        "description": "Cards use your theme’s surfaces, corners and shadows."
      }
    },
    {
      "@type": "ListItem",
      "@id": "q0yjx",
      "position": 3,
      "icon": "menu_book",
      "iconColor": "secondary",
      "item": {
        "@type": "Thing",
        "name": "With a link",
        "description": "Link a card to a page and “Read more” appears at the bottom.",
        "url": "#"
      }
    },
    {
      "@type": "ListItem",
      "@id": "yc1s2",
      "position": 4,
      "icon": "military_tech",
      "item": {
        "@type": "Thing",
        "name": "Any number",
        "description": "Add as many cards as you like; they wrap neatly on every screen."
      }
    }
  ]
}
:::

## Cards: filled, without media

:::block{#i0uvf}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "qsfu0",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Just text",
        "disambiguatingDescription": "Design Filled",
        "description": "No icon, no photo. Here a filled card on the primary container."
      }
    },
    {
      "@type": "ListItem",
      "@id": "u8obp",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "One design",
        "description": "The design, the color and the media apply to every card in the block."
      }
    },
    {
      "@type": "ListItem",
      "@id": "urznz",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Only a headline"
      }
    }
  ],
  "color": "primary-container",
  "media": "none"
}
:::

## Cards: filled, with icons

:::block{#dtk9f}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "zhzvg",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Text colour",
        "description": "An icon without a colour is drawn in the text colour."
      }
    },
    {
      "@type": "ListItem",
      "@id": "c14wv",
      "position": 2,
      "icon": "favorite",
      "iconColor": "primary",
      "item": {
        "@type": "Thing",
        "name": "Its own colour",
        "description": "Pick Primary, Secondary or Tertiary for the icon."
      }
    }
  ]
}
:::

## Cards: elevated, with buttons

:::block{#yxu10}
{
  "@type": "ItemList",
  "componentType": "ElevatedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "kpvgg",
      "position": 1,
      "icon": "volunteer_activism",
      "divider": true,
      "item": {
        "@type": "Thing",
        "name": "With buttons",
        "description": "A card without a page can have buttons, as Material 3’s action area.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "y4qfn",
            "name": "Get started",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "wydf9",
            "name": "Browse apps",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "s1h6d",
      "position": 2,
      "icon": "military_tech",
      "item": {
        "@type": "Thing",
        "name": "As many as you need",
        "description": "A card has no fixed maximum of buttons.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "ynmr9",
            "name": "Read more",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ]
}
:::

## Cards: filled, with a photo

:::block{#o3hui}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "w6oqg",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "With a photo",
        "disambiguatingDescription": "Media Image",
        "description": "A photo fills the top of the card, here on the secondary container.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "i4c0y",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Cropped to fit",
        "description": "Every photo is cropped to the same shape, so the cards stay aligned. This card opens a page that shows the same photo first, so the photo grows into it.",
        "url": "/blocks/cards/photo/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    }
  ],
  "color": "secondary-container",
  "media": "image"
}
:::

## Cards: filled, with a video

:::block{#ia29w}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "y62lh",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "With a video",
        "description": "A video shows its still with a play button.",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "htgpk",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "One media for all cards",
        "description": "The block sets the media; each card gives its own video."
      }
    }
  ],
  "media": "video",
  "color": "tertiary-container"
}
:::

## Image cards

### Images that open in the lightbox, with a keyword filter

:::block{#xzlc2}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "xpxds",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-pages.webp",
        "description": "The pages screen of the editor",
        "caption": "Pages",
        "keywords": [
          "editor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "rdvyi",
      "position": 2,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-home.webp",
        "description": "The home screen of the editor",
        "caption": "Home",
        "keywords": [
          "editor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "syadi",
      "position": 3,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/andromeda.webp",
        "description": "The Andromeda galaxy",
        "caption": "Andromeda",
        "keywords": [
          "space"
        ]
      }
    }
  ],
  "imageOpensIn": "lightbox",
  "filterBy": "keywords"
}
:::

### Images that do not open

:::block{#ga5iz}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ski8h",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-pages.webp",
        "description": "The pages screen of the editor",
        "caption": "Pages",
        "keywords": [
          "editor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "lmvw2",
      "position": 2,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-home.webp",
        "description": "The home screen of the editor",
        "caption": "Home",
        "keywords": [
          "editor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "klw4b",
      "position": 3,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/andromeda.webp",
        "description": "The Andromeda galaxy",
        "caption": "Andromeda",
        "keywords": [
          "space"
        ]
      }
    }
  ],
  "imageOpensIn": "none"
}
:::

### Images that follow their own address

:::block{#ea48u}
{
  "@type": "ItemList",
  "componentType": "ElevatedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wzcog",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-pages.webp",
        "description": "The pages screen of the editor",
        "caption": "Pages",
        "keywords": [
          "editor"
        ],
        "url": "/blocks/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "g4z28",
      "position": 2,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/editor-home.webp",
        "description": "The home screen of the editor",
        "caption": "Home",
        "keywords": [
          "editor"
        ],
        "url": "/blocks/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "zkzhq",
      "position": 3,
      "item": {
        "@type": "ImageObject",
        "contentUrl": "/images/uploads/2026/10/andromeda.webp",
        "description": "The Andromeda galaxy",
        "caption": "Andromeda",
        "keywords": [
          "space"
        ],
        "url": "/blocks/"
      }
    }
  ],
  "imageOpensIn": "link"
}
:::

## Card colors

A filled card takes one of the container colors in Color pairs, with its matching content color.

### Filled card on primary

:::block{#ioze7}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "sq37z",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "vxbgh",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "ll1b2",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "kr9tw",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary"
}
:::

### Filled card on secondary

:::block{#k2gn3}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "sprjh",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on secondary",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "v7wu9",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on secondary",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "qh082",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "xqfat",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "secondary"
}
:::

### Filled card on tertiary

:::block{#d19c1}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "gp1f4",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on tertiary",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "u4is3",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on tertiary",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "b8bon",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "o4ghd",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "tertiary"
}
:::

### Filled card on error

:::block{#mxboe}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "rahjo",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on error",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "sjegv",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on error",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "jah76",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "obeuq",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "error"
}
:::

### Filled card on primary container

:::block{#rhhin}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "il5ij",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary container",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "pu99t",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary container",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "mpa5p",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "cog8l",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary-container"
}
:::

### Filled card on secondary container

:::block{#k1mra}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "kpywb",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on secondary container",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "u8vy8",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on secondary container",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "jk86n",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "bvaja",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "secondary-container"
}
:::

### Filled card on tertiary container

:::block{#e31l0}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "tb2jj",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on tertiary container",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "lp45w",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on tertiary container",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "f6mm7",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "zdavd",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "tertiary-container"
}
:::

### Filled card on error container

:::block{#v8m89}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "tb43p",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on error container",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "nz7fx",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on error container",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "m6lw3",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "bkw2c",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "error-container"
}
:::

### Filled card on surface dim

:::block{#abo4p}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mi8bh",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface dim",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "fvb6o",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface dim",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "g7mtp",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "ukzem",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-dim"
}
:::

### Filled card on surface

:::block{#t0b8q}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "fahfc",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ch3wf",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "hltsv",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "ych1x",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface"
}
:::

### Filled card on surface bright

:::block{#e4396}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mvweu",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface bright",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "wq297",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface bright",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "cel6d",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "aakse",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-bright"
}
:::

### Filled card on surface container lowest

:::block{#o00kl}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "fuowl",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container lowest",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rhqrv",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container lowest",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "lfkln",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "njpp3",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-lowest"
}
:::

### Filled card on surface container low

:::block{#orop8}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "nyf72",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container low",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "x3c83",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container low",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "iayl8",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "uxq8y",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-low"
}
:::

### Filled card on surface container

:::block{#le2c3}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "iwzpb",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "zfbmc",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "cuels",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "q6pa5",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container"
}
:::

### Filled card on surface container high

:::block{#uu1y2}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ag82f",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container high",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "uh1jr",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container high",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "edndk",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "ok8ui",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-high"
}
:::

### Filled card on surface container highest

:::block{#a73js}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "dsjbm",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container highest",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "lhzu4",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container highest",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "i7bs8",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "yeclm",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-highest"
}
:::

### Filled card on inverse surface

:::block{#n0mw9}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "pqosf",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on inverse surface",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rhpi9",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on inverse surface",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "vnfqu",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "inf89",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "inverse-surface"
}
:::

### Filled card on primary fixed

:::block{#zzb4u}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "w34vm",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary fixed",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "bd3rp",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary fixed",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "oms9i",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "zbqgw",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary-fixed"
}
:::

### Filled card on primary fixed dim

:::block{#f0w9k}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s0zkb",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary fixed dim",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "jsxmj",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary fixed dim",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "o8wfu",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "lw9qb",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary-fixed-dim"
}
:::

### Filled card on secondary fixed

:::block{#rkwyl}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "apzfw",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on secondary fixed",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "cexk4",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on secondary fixed",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "a4xqu",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "qlo67",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "secondary-fixed"
}
:::

### Filled card on secondary fixed dim

:::block{#mjj8y}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mhl0c",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on secondary fixed dim",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "r3ydp",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on secondary fixed dim",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "bhg43",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "hb02a",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "secondary-fixed-dim"
}
:::

### Filled card on tertiary fixed

:::block{#s3x5z}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "a11ay",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on tertiary fixed",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "yhy67",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on tertiary fixed",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "jzimw",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "prfhc",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "tertiary-fixed"
}
:::

### Filled card on tertiary fixed dim

:::block{#vr9s9}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "un1mv",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on tertiary fixed dim",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "myivq",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on tertiary fixed dim",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "e8d2b",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "ai7bw",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "tertiary-fixed-dim"
}
:::

<div data-section="tertiary-container"></div>

## Cards in a tertiary container section

### Filled card on primary in a tertiary container section

:::block{#uq3lw}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "bu4gf",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary in a tertiary container section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "wkhgr",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary in a tertiary container section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "i89ww",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "lgqsz",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary"
}
:::

### Filled card on surface container high in a tertiary container section

:::block{#kba8p}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "l6uzb",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container high in a tertiary container section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "jx255",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container high in a tertiary container section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "rz2xe",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "g6oqt",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-high"
}
:::

### Filled card on inverse surface in a tertiary container section

:::block{#vgncs}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "n1xdj",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on inverse surface in a tertiary container section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "zn77k",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on inverse surface in a tertiary container section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "a0hsh",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "u2r2q",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "inverse-surface"
}
:::

### Filled card on tertiary container in a tertiary container section

:::block{#kyl5o}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t0yd3",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on tertiary container in a tertiary container section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "mp6pv",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on tertiary container in a tertiary container section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "qsdm4",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "rne0t",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "tertiary-container"
}
:::

<div data-section="primary"></div>

## Cards in a primary section

### Filled card on primary in a primary section

:::block{#zs3dd}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "lq0b2",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on primary in a primary section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "xdet8",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on primary in a primary section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "fmpv0",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "plba5",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "primary"
}
:::

### Filled card on secondary container in a primary section

:::block{#xpauf}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "p0qn4",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on secondary container in a primary section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "y1wl5",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on secondary container in a primary section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "d9a10",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "vpfor",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "secondary-container"
}
:::

### Filled card on surface container high in a primary section

:::block{#n3vak}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "notvc",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on surface container high in a primary section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ar1tc",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on surface container high in a primary section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "dp0uf",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "xulvs",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "surface-container-high"
}
:::

### Filled card on inverse surface in a primary section

:::block{#eea9t}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "kcemx",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Filled card on inverse surface in a primary section",
        "description": "Its text and icon are the matching content color."
      }
    },
    {
      "@type": "ListItem",
      "@id": "m5e8a",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on inverse surface in a primary section",
        "description": "Its buttons keep their contrast.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "lquoq",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "s852o",
            "name": "Later",
            "target": "#",
            "to": "page",
            "kind": "text"
          }
        ]
      }
    }
  ],
  "color": "inverse-surface"
}
:::

## Cards: the media at the side

In a narrow window the media is above the text.

### Photos at the left

:::block{#tob57}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "p4s2a",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Beside the text",
        "description": "The photo fills the left side of the card, from edge to edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "p4s2b",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "The whole card is a link",
        "description": "This card opens a page. Its text is longer than the text of the card before it, and the photo is as high as the card.",
        "url": "/blocks/cards/photo/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp#format=3:2&crop=20,10,60,60",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    }
  ],
  "media": "image",
  "mediaPlacement": "Leading"
}
:::

### Videos at the right, with buttons

:::block{#prs6z}
{
  "@type": "ItemList",
  "componentType": "ElevatedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "p4s3a",
      "position": 1,
      "divider": true,
      "item": {
        "@type": "Thing",
        "name": "Watch first",
        "description": "The video fills the right side of the card.",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "p4s4a",
            "name": "Open",
            "target": "#",
            "to": "page",
            "kind": "filled"
          }
        ]
      }
    }
  ],
  "media": "video",
  "mediaPlacement": "Trailing"
}
:::

### Photos at the left, and above the text in a large window

:::block{#sp8ls}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "p4s5a",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Moves with the window",
        "description": "The photo is beside the text from 840 pixels, and above it from 1200 pixels.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    }
  ],
  "media": "image",
  "mediaPlacement": "Leading",
  "breakpoints": {
    "large": {
      "mediaPlacement": "Top"
    }
  }
}
:::
