// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Test of the translation

   Every key of the table is used, every text in T('...') and in data-t has an entry,
   counted words are right in both languages in singular and plural.
   Usage: node tests/i18n.test.js
   ====================================================================== */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const ROOT = path.join(__dirname, '..'),
  TABLE = 'js/config/i18n.js';

function filesBelow(dir) {
  return fs
    .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? filesBelow(dir + '/' + e.name) : [dir + '/' + e.name]));
}
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
// Load the table in the given language, returns a function that evaluates expressions there
function load(language) {
  const page = vm.createContext({ navigator: { language }, localStorage: { getItem: () => null, setItem() {} } });
  vm.runInContext(read(TABLE), page, { filename: TABLE });
  return code => vm.runInContext(code, page);
}

let failed = 0;
function check(name, result, detail = '') {
  console.log((result ? 'ok   ' : 'FAIL ') + name + (result || !detail ? '' : ': ' + detail));
  if (!result) failed++;
}

const german = load('de'),
  english = load('en'),
  keys = german('Object.keys(EN)');
const code = filesBelow('js')
    .filter(file => file !== TABLE)
    .map(read)
    .join('\n'),
  html = read('index.html');
const QUOTED = /'((?:[^'\\\n]|\\.)*)'/g,
  CALLED = /\bT\('((?:[^'\\\n]|\\.)*)'/g,
  MARKED = /data-t="([^"]*)"/g;
const all = (text, pattern) => [...text.matchAll(pattern)].map(m => m[1]);

// Texts that only the table itself returns from a function
const OWN_KEYS = all(read(TABLE).slice(read(TABLE).indexOf('const MISSING')), QUOTED);
const present = new Set([...all(code, QUOTED), ...all(html, MARKED), ...OWN_KEYS]);
const unused = keys.filter(key => !present.has(key));
check('Every entry is used', unused.length === 0, unused.join(' | '));

const missing = [...new Set([...all(code, CALLED), ...all(html, MARKED)])].filter(key => !keys.includes(key));
check('Every text has an English entry', missing.length === 0, missing.join(' | '));

const COUNTS = [
  ['Runden', '1 Runde', '3 Runden', '1 round', '3 rounds'],
  ['Leben', '1 Leben', '3 Leben', '1 life', '3 lives'],
  ['Läufe', '1 Lauf', '3 Läufe', '1 run', '3 runs'],
  ['Sekunden', '1 Sekunde', '3 Sekunden', '1 second', '3 seconds'],
  ['Schuss', '1 Schuss', '3 Schuss', '1 shot', '3 shots'],
];
for (const [word, deOne, deMany, enOne, enMany] of COUNTS) {
  const got = [german, german, english, english].map((speak, i) => speak(`countText(${i % 2 ? 3 : 1}, '${word}')`));
  check('Counted word ' + word, got.join() === [deOne, deMany, enOne, enMany].join(), got.join(' | '));
}
check(
  'Points in singular and plural',
  german('scoreText(1)') === '1 Punkt' &&
    german('scoreText(2)') === '2 Punkte' &&
    english('scoreText(1)') === '1 point' &&
    english('scoreText(2)') === '2 points',
);
check('Percent in each language', german("T('{0} %', 60)") === '60 %' && english("T('{0} %', 60)") === '60%');

process.exit(failed ? 1 : 0);
