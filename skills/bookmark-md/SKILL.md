---
name: bookmark-md
description: Turn a short JSON file into printable bookmarks, front and back, four to a sheet with crop marks, as one HTML file (US Letter or A4) the user prints double-sided or saves as PDF. Use when the user wants bookmarks for a bookshop, library, author launch, poetry quote set, reading challenge, school or kids' reading log, or any tall printable bookmark with a quote, a title and details on the back.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/bookmark-md/
  repository: https://github.com/isatimur/bookmark-md
---

# bookmark-md

Turn the user's words into a sheet of tall bookmarks. Each bookmark has a front (a title or a quote) and a back (reading log lines, shop or library details, or event info). The output is one HTML file with two pages: the fronts, then the backs. The user prints it double-sided and cuts on the marks.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/bookmark-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/bookmark-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/bookmark-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/bookmark-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, addresses, hours, dates and web addresses the user gives. Ask for what is missing. Do not make up quotes: use the user's own, or text they say is free to use.
- **Keep the user's words.** Fix spelling. Do not add slogans or claims.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write the bookmarks in the user's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- What is it for: a shop, a library challenge, a book launch, a poem set, a kids' log?
- Front: a title, a quote, or both. Optional: a small label (`kicker`), an author, the shop or library name (`brand`).
- Back: a heading, a short text, up to 6 detail lines (address, hours, web address), a number of reading log lines (0 to 12), a foot line.
- Do they want a tassel hole mark? Which sheet: US Letter (2 × 6 in bookmarks) or A4 (50 × 180 mm)?

If the user says "no questions", take the defaults: theme from the pick step, sheet `letter`, no tassel. Say which defaults you took.

One or two bookmarks repeat to fill the sheet. Four different bookmarks (a poem set) fill it once.

### 2. Write the JSON

Write `bookmarks.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "theme": "academia",
  "sheet": "letter",
  "bookmarks": [
    {
      "kicker": "Books and tea",
      "title": "Get lost in a good one",
      "brand": "The Lantern Page",
      "back": { "heading": "Visit us", "details": ["12 Cobbler's Row", "Tuesday to Sunday, 10:00 to 18:00"] }
    }
  ]
}
```

### 3. Validate

```bash
node "ENGINE" validate bookmarks.json
```

Fix every error and run it again. Read the warnings too: a long quote makes the text shrink.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise pick three themes that suit the purpose (see [references/themes.md](references/themes.md)), render them side by side, and ask the user to choose.

```bash
node "ENGINE" preview bookmarks.json --themes deco,washi,kids --out bookmarks-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render bookmarks.json --theme deco --sheet letter --out bookmarks.html
```

Add `--tassel` for a tassel hole mark. Add `--size 50x180` or `--size 2x6` to override the size.

Open `bookmarks.html`. To print: US Letter or A4 landscape, margins "None", "Background graphics" on, scale 100%, double-sided, **flip on the short edge**. Cut on the crop marks. If the backs come out upside down or on the wrong bookmark, print again with `--flip long`. Test with one sheet before a big run.

`node "ENGINE" pdf bookmarks.html --out bookmarks.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output path, the theme, the sheet and size, and any warnings. Remind them of the duplex setting. Keep it short.

## Troubleshooting

- **Text looks small.** The quote or details are long, so the text shrank to fit. Shorten them.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **Backs do not line up with fronts.** Check the duplex edge: short edge by default. Try `--flip long`. Also check that the printer scale is 100%, not "fit to page".
- **White edge after cutting.** Backgrounds run 3 mm past the cut line. Cut on the marks, and print at 100%.

## Related skills

When the job grows past bookmark-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/bookmark-md.

- `bookcover-md`, when the book itself needs a cover: `/plugin install bookcover-md@artifacts`
- `zine-md`, when the bookmark goes into a zine: `/plugin install zine-md@artifacts`
- `exhibit-md`, when the bookmark is a gallery giveaway: `/plugin install exhibit-md@artifacts`
