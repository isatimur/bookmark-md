// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/bookmark-md/scripts/bookmark-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'bookmark-md.mjs');
const ENGINE = path.join(root, 'skills', 'bookmark-md', 'scripts', 'bookmark-md.mjs');
const example = path.join(root, 'examples', 'bookshop-promo.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bookmark-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.good));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { theme: 'neon', extra: 1, bookmarks: [{ author: 'x' }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(run(['validate', write('broken.json', '{ "bookmarks": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"bookmarks":[{"title":"T"}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes one HTML file with two sheets; flags apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--theme', 'kids', '--sheet', 'a4', '--size', '2x6', '--flip', 'long', '--tassel', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme kids, A4 landscape, 2 × 6 in bookmarks, 4 per sheet, 2 pages \(flip on the long edge\)/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /theme-kids/);
  assert.match(html, /@page\{size:297mm 210mm/);
  assert.match(html, /class="hole"/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', { bookmarks: [{ title: 'T' }] });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'deco,washi,kids', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--sheet']).status, 2);
  assert.equal(run(['render', example, '--size', '3x9']).status, 2);
  assert.equal(run(['render', example, '--flip', 'up']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'deco,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
