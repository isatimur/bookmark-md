# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `bookmark-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the print sheet.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Tall bookmarks in two sizes (2 × 6 in and 50 × 180 mm), front and back, an optional tassel hole mark, and reading log lines.
- Sheet imposition: four bookmarks per landscape US Letter or A4 sheet, crop marks, a 3 mm bleed, and backs mirrored for double-sided printing (`--flip short` or `long`).
- Five themes: `deco`, `exlibris`, `washi`, `kids` and `academia`.
- Right-to-left bookmarks for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/bookmark-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/bookmark-md/releases/tag/v0.1.0
