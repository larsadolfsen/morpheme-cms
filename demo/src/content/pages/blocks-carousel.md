---
id: abra0
title: "Carousel"
description: "Images, videos or cards swiped sideways, in Material 3's four carousel layouts."
path: "/blocks/carousel/"
seoTitle: "Carousel | Morpheme"
seoDescription: "Multi-browse, uncontained, hero and full-screen carousels, shown live."
---

# Carousel

Drawn by the Carousel component: the Carousel block, in Material 3's four layouts: Multi-browse, Uncontained, Hero and Full-screen. Items are images or videos in every layout; in Uncontained an item can also be a card.

[All blocks](/blocks/)

## Multi-browse

Browsing many visual items at once, like photos. A large, a medium and a small item show in a row; more large and medium items show as it widens.
:::block{#fy5gy}
{
  "@type": "ItemList",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "a1cr3",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "vberi",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "d55y4",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "dngye",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "emrte",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "gibq5",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "bx9as",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "culto",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "xvbp4",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "v1s60",
      "position": 10,
      "item": {
        "@type": "Thing",
        "name": "Seljalandsfoss",
        "description": "Water over the cliff.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/seljalandsfoss.webp",
          "description": "Seljalandsfoss waterfall in Iceland"
        }
      }
    }
  ]
}
:::

### Multi-browse with images and videos
Images and videos share a row. Each fills its item exactly, and the next one peeks at the edge.
:::block{#ib4gy}
{
  "@type": "ItemList",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ny40o",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn and its rings"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ejfq4",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "ewrqh",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "t6prf",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Another video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "badb5",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "jgl16",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "A third video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "igr4q",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "hrqug",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "A fourth video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    }
  ]
}
:::

## Uncontained

Items of one size, as many as fit, the next one cut off at the edge. For text-heavy items and stacked image and text.
:::block{#gmjlb}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "l8mur",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "url": "/blocks/carousel/saturn/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "f5hu9",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "m4ul4",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "myi39",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "pt10h",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "qwgbg",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "p0ezh",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "iyec0",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ijyvu",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "rwl2m",
      "position": 10,
      "item": {
        "@type": "Thing",
        "name": "Seljalandsfoss",
        "description": "Water over the cliff.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/seljalandsfoss.webp",
          "description": "Seljalandsfoss waterfall in Iceland"
        }
      }
    }
  ]
}
:::

### Uncontained with a header

With a header, an arrow icon button next to it opens the Show all page: every item in a grid, which slides in from the end of the line and slides out again with Back or its back arrow. Without a header, Show all stands under the row and opens the same page.
:::block{#vjarz}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "bn812",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "gy8sa",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "l70mf",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "sax65",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "h0jsd",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "s151w",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "wcjd8",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "fjdi0",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "hcru7",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ckdpg",
      "position": 10,
      "item": {
        "@type": "Thing",
        "name": "Seljalandsfoss",
        "description": "Water over the cliff.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/seljalandsfoss.webp",
          "description": "Seljalandsfoss waterfall in Iceland"
        }
      }
    }
  ],
  "header": "Space and mountains"
}
:::

### Uncontained with outlined cards

Cards in the Outlined variant, the default: an outline and no shadow. In Uncontained an item can be a card with text, a link or buttons.
:::block{#kg8xi}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wdufu",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "url": "/blocks/carousel/saturn/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "ag6a0",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "rx0gr",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "a8io5",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "um792",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "wnkez",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "giysx",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "n6j56",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      },
      "card": true
    }
  ]
}
:::

### Uncontained with filled cards

Cards in the Filled variant: a tonal surface and no outline.
:::block{#gzvjr}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "v4gu3",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "sjzl7",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "sklsx",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "ryvm4",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "zwha0",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "f97h3",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "c92b9",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "gfi2j",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      },
      "card": true
    }
  ],
  "design": "filled"
}
:::

### Uncontained with elevated cards

Cards in the Elevated variant: a shadow, no outline.
:::block{#mmzxl}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ys5vj",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "jpfwb",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "tlght",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "f0ns9",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "lfo3a",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "rhb09",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        },
        "potentialAction": [
          {
            "@type": "Action",
            "@id": "lf9sc",
            "name": "Read more",
            "to": "page",
            "kind": "text"
          }
        ]
      },
      "card": true
    },
    {
      "@type": "ListItem",
      "@id": "necam",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      },
      "card": true
    }
  ],
  "design": "elevated"
}
:::

### Uncontained with multi-aspect ratio

Multi-aspect ratio is on: items of different sizes, each as wide as its image, from 9:16 to 16:9.
:::block{#f9y9c}
{
  "@type": "ItemList",
  "componentType": "UncontainedMultiAspectRatioCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "mobf4",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": "/images/uploads/2026/10/saturn-portrait.webp"
      },
      "aspect": "9:16"
    },
    {
      "@type": "ListItem",
      "@id": "t3kih",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      },
      "aspect": "16:9"
    },
    {
      "@type": "ListItem",
      "@id": "prfcq",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      },
      "aspect": "1:1"
    },
    {
      "@type": "ListItem",
      "@id": "v5bcu",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      },
      "aspect": "4:3"
    },
    {
      "@type": "ListItem",
      "@id": "l7lit",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      },
      "aspect": "2:3"
    },
    {
      "@type": "ListItem",
      "@id": "e4cd2",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      },
      "aspect": "3:2"
    },
    {
      "@type": "ListItem",
      "@id": "ngz45",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      },
      "aspect": "4:5"
    },
    {
      "@type": "ListItem",
      "@id": "ijhqz",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      },
      "aspect": "3:4"
    },
    {
      "@type": "ListItem",
      "@id": "dw0we",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      },
      "aspect": "16:9"
    },
    {
      "@type": "ListItem",
      "@id": "me64j",
      "position": 10,
      "item": {
        "@type": "Thing",
        "name": "Seljalandsfoss",
        "description": "Water over the cliff.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/seljalandsfoss.webp",
          "description": "Seljalandsfoss waterfall in Iceland"
        }
      },
      "aspect": "1:1"
    }
  ]
}
:::

### Uncontained with multi-aspect ratio and videos

An item can be a video in every layout; it keeps its own play button. Each video is as wide as its own video is: 16:9 unless the item says another, so a landscape and a portrait video stand in one row.
:::block{#w57hb}
{
  "@type": "ItemList",
  "componentType": "UncontainedMultiAspectRatioCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "lh3d8",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "A landscape video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "nlhm0",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A portrait video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/shorts/dQw4w9WgXcQ"
        }
      },
      "media": "video",
      "aspect": "9:16"
    },
    {
      "@type": "ListItem",
      "@id": "jn9c7",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "With its own thumbnail",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "alt": "A turquoise lake below steep mountains",
      "media": "video",
      "thumbnail": "/images/editions/braies.webp"
    }
  ]
}
:::

### Uncontained with multi-aspect ratio, images and videos

Images and videos share a row, each in its own aspect ratio: a landscape image, a portrait video, a landscape video and a portrait image.
:::block{#ido6k}
{
  "@type": "ItemList",
  "componentType": "UncontainedMultiAspectRatioCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "qkavx",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      },
      "aspect": "16:9"
    },
    {
      "@type": "ListItem",
      "@id": "m9rja",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A portrait video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/shorts/dQw4w9WgXcQ"
        }
      },
      "media": "video",
      "aspect": "9:16"
    },
    {
      "@type": "ListItem",
      "@id": "xhzkp",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "A landscape video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "grm62",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      },
      "aspect": "2:3"
    }
  ]
}
:::

### Uncontained with multi-aspect ratio and whole images

Each item is as wide as its own image or video, from 9:16 to 16:9, in one row height; the whole image always shows. A 21:9 or 1:3 image is contained in the widest or narrowest item, never cut.
:::block{#z3dw1}
{
  "@type": "ItemList",
  "componentType": "UncontainedMultiAspectRatioCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "rsokw",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "9:16",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-9x16.webp",
          "description": "A mountain, 9:16"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "bolf6",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "1:1",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-1x1.webp",
          "description": "A mountain, 1:1"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "bbj3q",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Video, 16:9",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "s7bwa",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "4:3",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-4x3.webp",
          "description": "A mountain, 4:3"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "vuk4z",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "16:9",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-16x9.webp",
          "description": "A mountain, 16:9"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "cdlhp",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "21:9, shown whole",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-21x9.webp",
          "description": "A mountain, 21:9, shown whole"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "veewq",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Video, 9:16",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video",
      "aspect": "9:16"
    },
    {
      "@type": "ListItem",
      "@id": "n2g5i",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "1:3, shown whole",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/ratio-1x3.webp",
          "description": "A mountain, 1:3, shown whole"
        }
      }
    }
  ]
}
:::

### Uncontained with images and videos
Images and videos share a row of items of one size.
:::block{#eh5b2}
{
  "@type": "ItemList",
  "componentType": "UncontainedCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "lz87s",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn and its rings"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "tf1rz",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "tjauy",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "l9qor",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Another video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "jip9e",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "olwy2",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "A third video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "hvjzz",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "iplby",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "A fourth video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    }
  ]
}
:::

## Hero

Spotlighting very large visual items. One large item with a small one after it; a wider carousel shows more large items, always followed by a small one.
:::block{#q7pzy}
{
  "@type": "ItemList",
  "componentType": "HeroCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "qjoyq",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "txllr",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "oxfly",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "jsirx",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "kcffb",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "whfo0",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "srt51",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "wu5sz",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "nk3wa",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      }
    }
  ]
}
:::

### Hero, center-aligned

Center-aligned is on: a small item on each side of the large one.
:::block{#q54nu}
{
  "@type": "ItemList",
  "componentType": "CenterAlignedHeroCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "m5cwb",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn with its rings against black space"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "wmtuv",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "witsh",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "uzbd1",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "syeb1",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "gb66h",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "uh24v",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ezqpk",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "fsphn",
      "position": 9,
      "item": {
        "@type": "Thing",
        "name": "Passo Giau",
        "description": "Golden hour on stone.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/passo-giau.webp",
          "description": "A rocky peak in golden light above Passo Giau"
        }
      }
    }
  ]
}
:::

### Hero with images and videos
A video fills the large item exactly, as an image does.
:::block{#uznn5}
{
  "@type": "ItemList",
  "componentType": "HeroCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "devxs",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn and its rings"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "mcxm0",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "txwlx",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "zfxnd",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Another video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "bl8ic",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "dhxt6",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "A third video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "sgdqf",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "cuj64",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "A fourth video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    }
  ]
}
:::

## Full-screen

One edge-to-edge large item at a time, for immersive experiences. M3 shows it in portrait on compact and medium windows only, so from 840 px wide and in landscape it is drawn as a hero.
:::block{#tgcwz}
{
  "@type": "ItemList",
  "componentType": "FullScreenCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "smvdt",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "description": "Rings of ice and rock.",
        "image": "/images/uploads/2026/10/saturn-portrait.webp"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e31iv",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Earth from orbit",
        "description": "One thin blue edge.",
        "image": "/images/uploads/2026/10/earth-from-space-portrait.webp"
      }
    },
    {
      "@type": "ListItem",
      "@id": "imsn0",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "description": "Craters, all the way.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon, half in light, with its craters"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "w0wac",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "description": "A neighbour galaxy.",
        "image": "/images/uploads/2026/10/andromeda-portrait.webp"
      }
    },
    {
      "@type": "ListItem",
      "@id": "hj2oi",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "description": "A ridge above the road.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing-portrait.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "iji3r",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "The Matterhorn",
        "description": "Above the clouds.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/matterhorn-portrait.webp",
          "description": "The Matterhorn above a sea of clouds"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "hh77r",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Lake Louise",
        "description": "A lake like glass.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/lake-louise-portrait.webp",
          "description": "Snowy peaks mirrored in Lake Louise"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "ymury",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "Lago di Braies",
        "description": "Green water, grey rock.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/braies-portrait.webp",
          "description": "Lago di Braies under the Dolomites"
        }
      }
    }
  ]
}
:::

### Full-screen with images and videos
Images and videos in the full-screen layout.
:::block{#t78i1}
{
  "@type": "ItemList",
  "componentType": "FullScreenCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "pm66v",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Saturn",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/saturn.webp",
          "description": "Saturn and its rings"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "dm3qw",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "A video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "kzxi9",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "The Moon",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/moon.webp",
          "description": "The Moon"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "p7r96",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Another video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "own0o",
      "position": 5,
      "item": {
        "@type": "Thing",
        "name": "Andromeda",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "f2ny8",
      "position": 6,
      "item": {
        "@type": "Thing",
        "name": "A third video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    },
    {
      "@type": "ListItem",
      "@id": "b11hv",
      "position": 7,
      "item": {
        "@type": "Thing",
        "name": "Quiraing",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/editions/quiraing.webp",
          "description": "A winding road below the Quiraing ridge"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "o55zr",
      "position": 8,
      "item": {
        "@type": "Thing",
        "name": "A fourth video",
        "video": {
          "@type": "VideoObject",
          "contentUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
        }
      },
      "media": "video"
    }
  ]
}
:::
