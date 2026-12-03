// Validate a bookmark document. Zero dependencies: this mirrors
// schema/bookmark-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { SHEET_IDS, SIZE_IDS, FLIPS } from './sheets.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { kicker: 40, title: 80, quote: 400, author: 60, brand: 60 };
export const BACK_LIMITS = { heading: 60, text: 400, logLabel: 40, footer: 80 };
export const MAX_DETAILS = 6;
export const DETAIL_LIMIT = 60;
export const MAX_LOG = 12;
export const MAX_BOOKMARKS = 4;
const DOC_FIELDS = ['$schema', 'theme', 'sheet', 'size', 'flip', 'tassel', 'lang', 'bookmarks'];
const BOOKMARK_FIELDS = [...Object.keys(LIMITS), 'back'];
const BACK_FIELDS = [...Object.keys(BACK_LIMITS), 'details', 'log'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const LONG_QUOTE = 240;

const isText = (v) => typeof v === 'string';
const filled = (v) => isText(v) && v.trim() !== '';

function checkText(obj, key, max, where, errors) {
  if (obj[key] === undefined) return;
  if (!isText(obj[key])) errors.push(`"${where}${key}" must be text`);
  else if (charCount(obj[key]) > max) errors.push(`"${where}${key}" has ${charCount(obj[key])} characters; the limit is ${max}`);
}

function checkBack(back, where, errors) {
  if (!back || typeof back !== 'object' || Array.isArray(back)) return errors.push(`"${where}" must be an object`);
  for (const key of Object.keys(back)) {
    if (!BACK_FIELDS.includes(key)) errors.push(`unknown field "${where}.${key}" (allowed: ${BACK_FIELDS.join(', ')})`);
  }
  for (const [key, max] of Object.entries(BACK_LIMITS)) checkText(back, key, max, `${where}.`, errors);
  if (back.details !== undefined) {
    if (!Array.isArray(back.details)) errors.push(`"${where}.details" must be a list of short lines`);
    else {
      if (back.details.length > MAX_DETAILS) errors.push(`"${where}.details" has ${back.details.length} lines; the limit is ${MAX_DETAILS}`);
      back.details.forEach((line, i) => {
        if (!filled(line)) errors.push(`"${where}.details[${i}]" must be non-empty text`);
        else if (charCount(line) > DETAIL_LIMIT) errors.push(`"${where}.details[${i}]" has ${charCount(line)} characters; the limit is ${DETAIL_LIMIT}`);
      });
    }
  }
  if (back.log !== undefined && (!Number.isInteger(back.log) || back.log < 0 || back.log > MAX_LOG)) {
    errors.push(`"${where}.log" must be a whole number from 0 to ${MAX_LOG} (the count of reading log lines)`);
  }
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!DOC_FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${DOC_FIELDS.slice(1).join(', ')})`);
  }
  if ('$schema' in doc && !isText(doc.$schema)) errors.push('"$schema" must be text');
  for (const [key, ids] of [['theme', THEME_IDS], ['sheet', SHEET_IDS], ['size', SIZE_IDS], ['flip', FLIPS]]) {
    if (doc[key] === undefined) continue;
    if (!isText(doc[key])) errors.push(`"${key}" must be text`);
    else if (!ids.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${ids.join(', ')}`);
  }
  if (doc.tassel !== undefined && typeof doc.tassel !== 'boolean') errors.push('"tassel" must be true or false');
  if (doc.lang !== undefined) {
    if (!isText(doc.lang)) errors.push('"lang" must be text');
    else if (!LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  }

  const list = doc.bookmarks;
  if (!Array.isArray(list) || list.length === 0) {
    errors.push('"bookmarks" is required: a list of 1 to 4 bookmarks');
    return { errors, warnings };
  }
  if (list.length > MAX_BOOKMARKS) errors.push(`"bookmarks" has ${list.length} items; a sheet holds ${MAX_BOOKMARKS}, so use 1 to ${MAX_BOOKMARKS}`);
  list.forEach((bm, i) => {
    const where = `bookmarks[${i}].`;
    if (!bm || typeof bm !== 'object' || Array.isArray(bm)) return errors.push(`"bookmarks[${i}]" must be an object`);
    for (const key of Object.keys(bm)) {
      if (!BOOKMARK_FIELDS.includes(key)) errors.push(`unknown field "${where}${key}" (allowed: ${BOOKMARK_FIELDS.join(', ')})`);
    }
    for (const [key, max] of Object.entries(LIMITS)) checkText(bm, key, max, where, errors);
    if (!filled(bm.title) && !filled(bm.quote)) errors.push(`"bookmarks[${i}]" needs a "title", a "quote", or both`);
    if (bm.back !== undefined) checkBack(bm.back, `bookmarks[${i}].back`, errors);
    if (isText(bm.quote) && charCount(bm.quote) > LONG_QUOTE) {
      warnings.push(`bookmarks[${i}].quote has ${charCount(bm.quote)} characters; the text shrinks to fit a narrow bookmark. Consider a shorter quote.`);
    }
  });
  return { errors, warnings };
}
