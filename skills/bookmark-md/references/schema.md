# Bookmarks JSON

One file holds one sheet. The JSON Schema is in [../schema.json](../schema.json).

## Top level

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `bookmarks` | yes | list of 1 to 4 | The bookmarks. 1 or 2 repeat to fill the sheet. 4 fill it once. 3 leave the last slot empty. |
| `theme` | no | `deco`, `exlibris`, `washi`, `kids` or `academia` | Default `deco`. See [themes.md](themes.md). |
| `sheet` | no | `letter` or `a4` | Default `letter`. Landscape. |
| `size` | no | `2x6` or `50x180` | 2 × 6 in or 50 × 180 mm. Default `2x6` on letter, `50x180` on a4. |
| `flip` | no | `short` or `long` | The edge the sheet turns on when printed double-sided. Default `short`. |
| `tassel` | no | true or false | Marks a tassel hole ring near the top. Default false. |
| `lang` | no | language tag | Default `en`. `ar`, `he`, `fa` and `ur` set the bookmarks right to left. |
| `$schema` | no | URL | Lets editors check the file. |

Any other field is an error.

## One bookmark

Each bookmark needs a `title`, a `quote`, or both.

| Field | Limit | What it holds |
| --- | --- | --- |
| `kicker` | 40 characters | A small label above the title. |
| `title` | 80 characters | A book, an event or a name. |
| `quote` | 400 characters | A quote or a short poem. Line breaks stay. Over 240, `validate` warns. |
| `author` | 60 characters | Who wrote the quote. |
| `brand` | 60 characters | The shop, library or press, at the foot of the front. |
| `back` | | The back. See below. If you leave it out, the back shows the brand, author or title once. |

## The back

| Field | Limit | What it holds |
| --- | --- | --- |
| `heading` | 60 characters | The back's headline. |
| `text` | 400 characters | A blank line starts a paragraph. Lines that start with `- ` form a list. |
| `log` | 0 to 12 | How many blank reading log lines to print. |
| `logLabel` | 40 characters | A short label above the log lines. |
| `details` | 6 lines of 60 characters | Address, hours, web address, event details. |
| `footer` | 80 characters | One line at the foot. |

All text is escaped. HTML in the text shows as text; it never runs.

## Example

```json
{
  "theme": "exlibris",
  "sheet": "a4",
  "tassel": true,
  "bookmarks": [
    {
      "kicker": "A new novel",
      "title": "The Salt Orchard",
      "quote": "Some gardens grow only what the sea allows.",
      "author": "Imogen Vale",
      "back": { "heading": "Launch evening", "details": ["Friday 20 June, 19:00", "Free. Please reserve a seat."] }
    }
  ]
}
```
