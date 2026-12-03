// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import deco from './deco.mjs';
import exlibris from './exlibris.mjs';
import washi from './washi.mjs';
import kids from './kids.mjs';
import academia from './academia.mjs';

export const THEMES = Object.fromEntries([deco, exlibris, washi, kids, academia].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'deco';
