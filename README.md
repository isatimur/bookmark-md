# bookmark-md

[![CI](https://github.com/isatimur/bookmark-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/bookmark-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/bookmark-md)](https://github.com/isatimur/bookmark-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0f1512)](https://isatimur.github.io/bookmark-md/)

Turn a short JSON file into printable bookmarks people keep.

![A US Letter sheet of four poetry bookmark fronts with crop marks](site/shots/sheet-front.jpg)

bookmark-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/bookmark-md/

## What it does

- Turns your words into tall bookmarks: 2 × 6 in on US Letter, 50 × 180 mm on A4. Front and back.
- Prints four to a sheet with crop marks and a bleed. The backs come out mirrored, so each one lands behind its own front when you print double-sided.
- Fronts hold a title or a quote and an author or brand. Backs hold reading log lines, shop or library details, or event info.
- Marks an optional tassel hole.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left bookmarks for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/bookmark-md
/plugin install bookmark-md@bookmark-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/bookmark-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/bookmark-md render shop.json --out shop.html
```

## Ask your agent

> Make bookmarks for our bookshop. A quote on the front, our hours on the back.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your text in three themes, front and back, so you can pick one.
5. Render the sheet and open it for you to print.

The skill never invents addresses, hours or names.

## Print it

Print the HTML file from a browser: landscape, margins none, background graphics on, scale 100%, double-sided, **flip on the short edge**. Cut on the marks. If the backs come out wrong, render again with `--flip long`. Test one sheet first.

## Themes

| | |
| --- | --- |
| ![Deco](site/shots/deco-front.jpg) **deco**: gold line on navy | ![Ex libris](site/shots/exlibris-front.jpg) **exlibris**: engraved bookplate |
| ![Washi](site/shots/washi-front.jpg) **washi**: torn paper, vertical title | ![Kids](site/shots/kids-front.jpg) **kids**: bright sticker |
| ![Academia](site/shots/academia-front.jpg) **academia**: oxblood and brass | |

More in [skills/bookmark-md/references/themes.md](skills/bookmark-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/bookmark-md.mjs <command>`.

```text
bookmark-md validate <bookmarks.json>
bookmark-md render   <bookmarks.json> [--theme deco|exlibris|washi|kids|academia] [--sheet letter|a4]
                     [--size 2x6|50x180] [--flip short|long] [--tassel] [--out sheet.html]
bookmark-md preview  <bookmarks.json> [--themes a,b,c] [--out previews.html]
bookmark-md pdf      <sheet.html> [--out sheet.pdf]    # only when Playwright is installed
bookmark-md themes
```

The input format is in [skills/bookmark-md/references/schema.md](skills/bookmark-md/references/schema.md) and [schema/bookmark-md.schema.json](schema/bookmark-md.schema.json). The five examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x sheet x size prints on two pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
