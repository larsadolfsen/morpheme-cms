# Prices, ratings, and event times

How a price, a rating, and the time of an event are stored and shown

## Price

A price is in the `offers` of an `item` whose type takes them, like `Product`, `Service`, or `Event`:

```json
{
  "@type": "ListItem",
  "position": 1,
  "item": {
    "@type": "Product",
    "name": "Pro",
    "offers": {
      "price": 19,
      "priceCurrency": "EUR",
      "priceSpecification": {
        "unitText": "per month"
      }
    }
  }
}
```

- **`price`:** a number, like `19`, never text like `€19`
- **`priceCurrency`:** a three-letter ISO 4217 code, like `EUR`, `USD`, or `DKK`
- **`priceSpecification.unitText`:** the unit, like `per month`
- **Format:** the site formats the price for the reader

A component without a place for the price keeps it but doesn't show it. A card shows the price in its secondary line, after the subhead.

## Rating

A `Review` can have a `reviewRating`, a `Rating` with `ratingValue` from 1 to 5 and `bestRating` of `5`. A card or a list shows it as five icons, `star` for each whole point and `star_half` for a half, with the text "4 out of 5 stars" for a screen reader, and no star is ever the only sign of the number.

- **Aggregate:** a `Product`, `Service`, or the business shows an `aggregateRating`, which the site works out from the published reviews whose `itemReviewed` is that item, like "4.6 (23)". It's never typed in
- **JSON-LD:** the site writes `aggregateRating` only when a page shows it, and only from reviews that appear on the site
- **Stored:** `reviewRating` is stored on the `Review`, and a writer sets it with a star picker in the editor

```json
{
  "@type": "Review",
  "@id": "r2d9",
  "author": "Sam",
  "reviewBody": "Best bread in town.",
  "reviewRating": { "@type": "Rating", "ratingValue": 5, "bestRating": 5 }
}
```

### Event times

An `Event`'s `startDate` and `endDate` are ISO 8601 dates and times, with an offset like `+01:00` or without one:

- **Without an offset:** the time is in the site's `timeZone`. See [The site and the business](globals.md#the-site-and-the-business)
- **Shown as:** a `time` element with `datetime`, written in the site's zone with its short name, like "Fri 18 December, 18:00 CET". A visitor in another zone sees the same time, so a bookable hour is never misread
- **An event for people elsewhere:** the writer can choose another IANA zone for the event, which is stored as the offset in `startDate`, and the page also shows the visitor's own time in a second line, like "12:00 in your time"
- **Add to calendar:** an [assist chip](../components/chip/assist.md) downloads an `.ics` file with the same times, in UTC

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
