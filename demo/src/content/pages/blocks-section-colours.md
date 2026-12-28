---
id: wsxge
title: "Section colours"
description: "Sections on every Material colour pair and an image, holding the main blocks."
path: "/blocks/section-colours/"
seoTitle: "Section colours | Morpheme"
seoDescription: "Sections on every Material colour pair and an image, holding the main blocks."
---

# Section colours

A section takes one of Material's colour pairs (such as Surface, Primary container or Tertiary) or an image behind it. The first sections hold the main blocks. The others hold buttons and cards, so every colour is seen.

[All blocks](/blocks/)

<div data-section="surface"></div>

## On surface

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on surface
- Second point on surface

### Text on surface

Body text on surface keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on surface

:::block{#d5w1h}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "kclac",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Surface",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "baeda",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "oe919",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "o0y03",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface

:::block{#gcnpw}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "o2fxb",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Surface",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "uykl1",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Surface",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "utmgc",
            "name": "Open on Surface",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "blsy8",
            "name": "Later",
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

### List on surface

:::block{#re6np}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "gie6s",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Surface",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "kf0d0",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Surface",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on surface

:::block{#r41yo}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ebh8f",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "kycnr",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "bzaut",
            "name": "On Surface",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "azwzb",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "efmx6",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "za9xq",
            "name": "On Surface",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": false
}
:::

### Image on surface

![The Earth seen from space, with clouds over the ocean](/images/uploads/2026/10/earth-from-space.webp)

<div data-section="primary-container"></div>

## On primary container

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on primary container
- Second point on primary container

### Text on primary container

Body text on primary container keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on primary container

:::block{#tlcbl}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "jg45l",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Primary container",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "glnay",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "onvzk",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "v92yu",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on primary container

:::block{#p48zs}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "alf79",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Primary container",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "mg8p7",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Primary container",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "irca7",
            "name": "Open on Primary container",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "pq1ij",
            "name": "Later",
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

### List on primary container

:::block{#j6q3y}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "dx2gj",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Primary container",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "a1s8z",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Primary container",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on primary container

:::block{#n6y9q}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "tkamf",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "r7tf6",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "fwvru",
            "name": "On Primary container",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "n4tri",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "izx0i",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "pw94b",
            "name": "On Primary container",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": false
}
:::


<div data-section="secondary-container"></div>

## On secondary container

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on secondary container
- Second point on secondary container

### Text on secondary container

Body text on secondary container keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on secondary container

:::block{#e5q2j}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "jwjpr",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Secondary container",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "f594a",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "y9z77",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ojftm",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on secondary container

:::block{#itxfb}
{
  "@type": "ItemList",
  "componentType": "ElevatedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "c4q78",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Secondary container",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "yrub7",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Secondary container",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "yejrk",
            "name": "Open on Secondary container",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "bdwpo",
            "name": "Later",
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

### List on secondary container

:::block{#jape5}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ifkij",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Secondary container",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "ctc2x",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Secondary container",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on secondary container

:::block{#yjzd9}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ha4jr",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "ta22u",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "ki07n",
            "name": "On Secondary container",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "akple",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "ow8y9",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "tync9",
            "name": "On Secondary container",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": false
}
:::


<div data-section="tertiary-container"></div>

## On tertiary container

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on tertiary container
- Second point on tertiary container

### Text on tertiary container

Body text on tertiary container keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on tertiary container

:::block{#vcaj6}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ie0va",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Tertiary container",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ry4e1",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ubjpg",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "xj06o",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on tertiary container

:::block{#tnmsh}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mpffw",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Tertiary container",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "m9h18",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Tertiary container",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "hcjta",
            "name": "Open on Tertiary container",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "uu2un",
            "name": "Later",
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

### List on tertiary container

:::block{#ec9s3}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ukpwz",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Tertiary container",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "dpuae",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Tertiary container",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on tertiary container

:::block{#sfo13}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "nd64z",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "au7a1",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "y3376",
            "name": "On Tertiary container",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "zoii3",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "b0h6g",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "kuqo1",
            "name": "On Tertiary container",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": true
}
:::


<div data-section="primary"></div>

## On primary

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on primary

:::block{#ur7dh}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ulx8v",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on primary",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "hoekj",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "bbic0",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "fty7a",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on primary

:::block{#n78r7}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "vk43c",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on primary",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="secondary"></div>

## On secondary

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on secondary

:::block{#ma4fv}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "vproo",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on secondary",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "anwje",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "qi0y6",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "fef4z",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on secondary

:::block{#gpsyg}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "asrrs",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on secondary",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="tertiary"></div>

## On tertiary

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on tertiary

:::block{#ymsvu}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ke6nj",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on tertiary",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "zurr5",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "w7qhp",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "td8mh",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on tertiary

:::block{#d1cdk}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "r5u3w",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on tertiary",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="error"></div>

## On error

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on error

:::block{#a03ps}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "er8u7",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on error",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "fe8lc",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "gurhu",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "gtluj",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on error

:::block{#cr5t4}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ixbfm",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on error",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="error-container"></div>

## On error container

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on error container

:::block{#v28jt}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "xze6h",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on error container",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "b3xae",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "qstxt",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "eaqfc",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on error container

:::block{#ppkhd}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "zh1l9",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on error container",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-dim"></div>

## On surface dim

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface dim

:::block{#ioyn0}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wyen0",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface dim",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "mwzvx",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "traol",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "u1e7y",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface dim

:::block{#a0e6h}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "gwj9k",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface dim",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-bright"></div>

## On surface bright

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface bright

:::block{#ps85h}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "cx3zg",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface bright",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "cg5zc",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "hrzaj",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "gcnme",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface bright

:::block{#rzotg}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "os23r",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface bright",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-container-lowest"></div>

## On surface container lowest

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface container lowest

:::block{#v1de3}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "lkix6",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface container lowest",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "vlck2",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "kxtx4",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ihc9p",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface container lowest

:::block{#xegzr}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "g49q6",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface container lowest",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-container-low"></div>

## On surface container low

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface container low

:::block{#ttkj7}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "l84rk",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface container low",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "l216y",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "q5vg5",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "bnpbk",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface container low

:::block{#o41jq}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "n5xw9",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface container low",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-container"></div>

## On surface container

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface container

:::block{#skpu3}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wb4qt",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface container",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "rdcvq",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "a0nbd",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "i7isa",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface container

:::block{#d9lry}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "begjs",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface container",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-container-high"></div>

## On surface container high

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface container high

:::block{#l7pde}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "f0idq",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface container high",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "cbkid",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ffjvk",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ix1y5",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface container high

:::block{#ubsxr}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "potyl",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface container high",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="surface-container-highest"></div>

## On surface container highest

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on surface container highest

:::block{#unaf4}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "pmriw",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on surface container highest",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "hc6yd",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ngfiz",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "vqbvx",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface container highest

:::block{#jrm99}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "o2s2h",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on surface container highest",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="inverse-surface"></div>

## On inverse surface

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on inverse surface

:::block{#a9t8s}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "tye06",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on inverse surface",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "a8lbx",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "lcx52",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "hz4nz",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on inverse surface

:::block{#saw4p}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "hcqch",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on inverse surface",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="primary-fixed"></div>

## On primary fixed

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on primary fixed

:::block{#qfjc8}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "sv46l",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on primary fixed",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ur74c",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "zs7n9",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "lejqi",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on primary fixed

:::block{#k6tan}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t2m0r",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on primary fixed",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="primary-fixed-dim"></div>

## On primary fixed dim

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on primary fixed dim

:::block{#buqy5}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "jl4e4",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on primary fixed dim",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "fln2g",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "gbn3g",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "oj4qc",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on primary fixed dim

:::block{#bimo6}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ed798",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on primary fixed dim",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="secondary-fixed"></div>

## On secondary fixed

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on secondary fixed

:::block{#e6yai}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "h9bz6",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on secondary fixed",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "rge8v",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "w87m0",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "i1k3x",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on secondary fixed

:::block{#vpnn8}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "gltoe",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on secondary fixed",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="secondary-fixed-dim"></div>

## On secondary fixed dim

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on secondary fixed dim

:::block{#evkfz}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "qzada",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on secondary fixed dim",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "szfp5",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ksdbw",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "tj1j2",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on secondary fixed dim

:::block{#v5ys8}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "z2m0n",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on secondary fixed dim",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="tertiary-fixed"></div>

## On tertiary fixed

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on tertiary fixed

:::block{#gctw7}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "nq7zn",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on tertiary fixed",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "r3q7s",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "odpdk",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ksd56",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on tertiary fixed

:::block{#k6zv2}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wh0xo",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on tertiary fixed",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="tertiary-fixed-dim"></div>

## On tertiary fixed dim

The text of a section: a [link](/about/), some **bold text** and *italic text*.

### Buttons on tertiary fixed dim

:::block{#igdfu}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "p238s",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on tertiary fixed dim",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "o8d31",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "qvcfx",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "kskef",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on tertiary fixed dim

:::block{#t0jsk}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "vo87n",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on tertiary fixed dim",
        "description": "A card on a section keeps its text and icon readable."
      }
    }
  ]
}
:::

<div data-section="" data-picture="/images/uploads/2026/10/andromeda.webp" data-alt="A galaxy of stars"></div>

## On image

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on image
- Second point on image

### Text on image

Body text on image keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on image

:::block{#hrgfb}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s2c5v",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Image",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "hkqj4",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "fyb9p",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "jz9dl",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on image

:::block{#aas1v}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "oy5bq",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Image",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "qzbxm",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Image",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "by1m5",
            "name": "Open on Image",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "kur1m",
            "name": "Later",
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

### List on image

:::block{#uom49}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "pcpa0",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Image",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "w2lb8",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Image",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on image

:::block{#l1k6c}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "lrter",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "t9bh2",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "vl0ax",
            "name": "On Image",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "zc132",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "ppx0l",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "cidkd",
            "name": "On Image",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": false
}
:::


<div data-section="surface" data-picture="/images/uploads/2026/10/andromeda.webp" data-alt="A galaxy of stars"></div>

## On surface with image

The text of a section: a [link](/about/), some **bold text**, some *italic text* and a list.

- First point on surface with image
- Second point on surface with image

### Text on surface with image

Body text on surface with image keeps its contrast, with a [link](/about/) and `inline code`.

### Buttons on surface with image

:::block{#dx4ng}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "aj7ba",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled on Surface with image",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "jf7jk",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "k5v3m",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "f8iec",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

### Cards on surface with image

:::block{#rl9f4}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "og1a6",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Card on Surface with image",
        "description": "A card on a section keeps its text and icon readable."
      }
    },
    {
      "@type": "ListItem",
      "@id": "lp8p1",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Button card on Surface with image",
        "description": "Its button sits inside the card.",
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "s8un4",
            "name": "Open on Surface with image",
            "target": "#",
            "to": "page",
            "kind": "filled"
          },
          {
            "@type": "Action",
            "@id": "zbw5p",
            "name": "Later",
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

### List on surface with image

:::block{#a5lsf}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "jnjji",
      "position": 1,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Row on Surface with image",
        "description": "A row with a text."
      }
    },
    {
      "@type": "ListItem",
      "@id": "qvc0r",
      "position": 2,
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Second row on Surface with image",
        "description": "And its supporting text."
      }
    }
  ]
}
:::

### Table on surface with image

:::block{#lrg8w}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "oj5pb",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "j1ih7",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "zeqaa",
            "name": "On Surface with image",
            "value": "Yes"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "sxj0o",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "wib18",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "aqcp0",
            "name": "On Surface with image",
            "value": "Yes"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan",
  "striped": false
}
:::

