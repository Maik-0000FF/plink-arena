// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Test of the interface for native controls

   What the game shows it draws itself: every control is built once in js/ui/controls.js.
   The source is searched as text, so the rules apply to the notation used here.

   Found in the source                                      where          result
   el('button' ...) or el('input' ...)                      controls.js    allowed
   el('button' ...) or el('input' ...)                      any other      error: use the building block
   createElement('button' | 'input' | 'select' | ...)       everywhere     error
   <button>, <input>, <select>, <textarea>, <datalist>      index.html     error
   el('select' | 'textarea' | 'datalist' | 'option')        everywhere     error: native select list or text field
   inp.type = 'range'                                       controls.js    allowed (slider with its own appearance)
   .type = 'date' | 'time' | 'color' | 'file' | 'text' ...  everywhere     error: native picker or text field with spell checking
   setAttribute('title' ...) or title="..." in HTML         everywhere     error: native tooltip
   alert(...), confirm(...), prompt(...)                    everywhere     error: native dialog
   contenteditable                                          everywhere     error: spell checking of the browser
   event contextmenu not intercepted                        input.js       error: context menu of the browser
   toBlob, toDataURL, download link                         everywhere     error: the game stores no pictures and no files
   fetch, XMLHttpRequest, WebSocket, sendBeacon             everywhere     error: the game sends nothing
   style="...", <style>, setAttribute('style' ...)          everywhere     error: the policy refuses inline styles
   element.style.x = ..., element.style.cssText = ...       everywhere     allowed, the policy does not restrict scripts
   #a1b2c3, rgb(...), hsl(...)                              css            error: colors come from js/config/theme.js as variables
   document.title = ...                                     everywhere     allowed (title of the window, no tooltip)
   <title> in the head of the page                          index.html     allowed

   Not covered: a tooltip through the property element.title, because in the text it cannot be told apart
   from own properties of the same name.
   Usage: node tests/ui.test.js
   ====================================================================== */
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..'),
  BLOCKS = 'js/ui/controls.js',
  PAGE = 'index.html';

function filesBelow(dir) {
  return fs
    .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? filesBelow(dir + '/' + e.name) : [dir + '/' + e.name]));
}
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

const NATIVE_TAGS = 'button|input|select|textarea|datalist|option';
const ALLOWED_INPUT_TYPES = ['button', 'range'];
// Each rule: name, pattern, files it does not apply to
const RULES = [
  ['control outside of its building block', /\bel\('(?:button|input)'/g, [BLOCKS]],
  ['control created without a building block', new RegExp("createElement\\('(?:" + NATIVE_TAGS + ")'\\)", 'g'), []],
  ['control in the HTML', new RegExp('<(?:' + NATIVE_TAGS + ')\\b', 'g'), []],
  ['native select list or text field', /\bel\('(?:select|textarea|datalist|option)'/g, []],
  ['native tooltip', /setAttribute\('title'|\stitle="/g, []],
  ['native dialog', /(?<![.\w])(?:alert|confirm|prompt)\(/g, []],
  ['spell checking of the browser', /contenteditable/gi, []],
  ['storing pictures or files', /\.toBlob\(|\.toDataURL\(|\.download\s*=/g, []],
  ['inline style', /\sstyle=["'`]|<style\b|setAttribute\('style'/g, []],
  ['sending data', /(?<![.\w])(?:fetch|import)\(|XMLHttpRequest|WebSocket|WebTransport|EventSource|RTCPeerConnection|sendBeacon/g, []],
];

let failed = 0;
function check(name, found) {
  console.log((found.length ? 'FAIL ' : 'ok   ') + name + (found.length ? ': ' + found.join(' | ') : ''));
  if (found.length) failed++;
}
// Places of a pattern as "file:line"
function places(file, text, pattern) {
  return [...text.matchAll(pattern)].map(m => file + ':' + text.slice(0, m.index).split('\n').length);
}

const sources = [...filesBelow('js').filter(file => !file.startsWith('js/vendor/')), PAGE].map(file => [file, read(file)]);
for (const [name, pattern, exempt] of RULES) {
  check(
    'Not found: ' + name,
    sources.filter(([file]) => !exempt.includes(file)).flatMap(([file, text]) => places(file, text, pattern)),
  );
}

// Input fields: only the allowed kinds
const TYPE_SET = /\.type = '([a-z-]+)'/g;
check(
  'Not found: native picker or text field',
  sources.flatMap(([file, text]) =>
    [...text.matchAll(TYPE_SET)]
      .filter(m => !ALLOWED_INPUT_TYPES.includes(m[1]))
      .map(m => file + ':' + text.slice(0, m.index).split('\n').length + ' (' + m[1] + ')'),
  ),
);

// Context menu of the browser: the event is intercepted
const MENU_BLOCKED = /addEventListener\('contextmenu',\s*e => e\.preventDefault\(\)/;
check(
  'Not found: context menu of the browser',
  MENU_BLOCKED.test(read('js/ui/input.js')) ? [] : ['js/ui/input.js does not intercept contextmenu'],
);

// Stylesheets load nothing from other places
check(
  'Not found: foreign address in a stylesheet',
  filesBelow('css').flatMap(file => places(file, read(file), /@import|url\(['"]?(?:https?:)?\/\//g)),
);

// Colors are defined once, in js/config/theme.js
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/gi;
check(
  'Not found: color in a stylesheet',
  filesBelow('css').flatMap(file =>
    places(
      file,
      read(file).replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' ')),
      COLOR,
    ),
  ),
);

// The browser enforces it as well
const POLICY = read(PAGE).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
check(
  'Not found: gap in the policy against sending',
  ["default-src 'none'", "script-src 'self'", "style-src 'self'", "connect-src 'none'", "form-action 'none'"].filter(
    rule => !POLICY.split('; ').includes(rule),
  ),
);

// Counter-check: the rules find the forbidden forms
const TRAPS = [
  ["const s = el('select', 'x');", 'native select list or text field'],
  ["document.createElement('input')", 'control created without a building block'],
  ['<select id="a">', 'control in the HTML'],
  ["b.setAttribute('title', 'x')", 'native tooltip'],
  ['<p title="x">', 'native tooltip'],
  ["if (confirm('x')) go();", 'native dialog'],
  ['<div contenteditable>', 'spell checking of the browser'],
  ["shot.toDataURL('image/png')", 'storing pictures or files'],
  ["a.download = 'picture.png';", 'storing pictures or files'],
  ["navigator.sendBeacon('/x', data)", 'sending data'],
  ["fetch('/x')", 'sending data'],
  ['<p style="color: red">', 'inline style'],
  ["e.setAttribute('style', 'left: 0')", 'inline style'],
  ["new EventSource('/x')", 'sending data'],
  ["import('https://x')", 'sending data'],
  ["const b = el('button', 'x');", 'control outside of its building block'],
];
const HARMLESS = [
  "e.style.cssText = 'left: 0';",
  "document.title = 'x';",
  '<title>Game</title>',
  "UI.confirm('x')",
  "HUD.title = el('div', 'p-title');",
];
check(
  'Counter-check: every forbidden form is found',
  TRAPS.filter(([text, rule]) => !RULES.find(r => r[0] === rule)[1][Symbol.match](text)).map(([text]) => text),
);
check(
  'Counter-check: nothing allowed is reported',
  HARMLESS.filter(text => RULES.some(r => text.match(r[1]))),
);

process.exit(failed ? 1 : 0);
