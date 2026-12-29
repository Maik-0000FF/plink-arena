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
   el('style'), createElement('style')                      everywhere     error: the same
   element.style.x = ..., element.style.cssText = ...       everywhere     allowed, the policy does not restrict scripts
   #a1b2c3, rgb(...), oklch(...), white in a value          css            error: colors come from js/config/theme.js as variables
   transparent, currentColor, names such as #fade           css            allowed
   '#a1b2c3', 'rgb(1, 2, 3)', fillStyle = 'white'           js             error, except for theme.js and figures.js
   var(--name) that nothing defines                         css            error: the color would silently be missing
   document.title = ...                                     everywhere     allowed (title of the window, no tooltip)
   <title> in the head of the page                          index.html     allowed

   Not covered: a tooltip through the property element.title, because in the text it cannot be told apart
   from own properties of the same name.
   Usage: node tests/ui.test.js
   ====================================================================== */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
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
  ['inline style', /\sstyle=["'`]|<style\b|setAttribute\('style'|(?:\bel|createElement)\('style'/g, []],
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

/* Colors are defined once, in js/config/theme.js. Those of the figures are part of their drawing */
const NAMED =
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
      .split(' ')
      .join('|'),
  HEX = '#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\\w-])',
  MIXED = '\\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color|color-mix)a?\\(',
  CSS_COLOR = new RegExp(`${HEX}|${MIXED}|(?<![\\w-])(?:${NAMED})(?![\\w(-])`, 'gi'),
  JS_COLOR = new RegExp(`['"\`]${HEX}['"\`]|${MIXED}\\s*[\\d.]|(?:Style|Color|\\.style\\.\\w+) = ['"\`](?:${NAMED})['"\`]`, 'gi'),
  JS_EXEMPT = ['js/config/theme.js', 'js/data/figures.js'];
// Same length as before, so that the lines stay right
const blank = text => text.replace(/[^\n]/g, ' '),
  noComments = css => css.replace(/\/\*[\s\S]*?\*\//g, blank),
  // Only what stands in a value
  values = css => {
    const text = noComments(css);
    let out = '',
      at = 0;
    for (const m of text.matchAll(/([\w-]+\s*:)([^;{}]+)(?=[;}])/g)) {
      const from = m.index + m[1].length;
      out += blank(text.slice(at, from)) + m[2];
      at = from + m[2].length;
    }
    return out + blank(text.slice(at));
  };
const styles = filesBelow('css').map(file => [file, read(file)]);
check(
  'Not found: color in a stylesheet',
  styles.flatMap(([file, text]) => places(file, values(text), CSS_COLOR)),
);
check(
  'Not found: color in a script',
  sources.filter(([file]) => file !== PAGE && !JS_EXEMPT.includes(file)).flatMap(([file, text]) => places(file, text, JS_COLOR)),
);

// A misspelled variable is no error for the browser, the color is just missing
const inTheme = vm.runInNewContext(read('js/config/theme.js') + ';Object.keys({ ...THEME.css, ...CSS_SHARED })'),
  // Set in stylesheets, or by scripts as setProperty('--name' or in cssText
  SET = /(--[\w-]+)\s*:|setProperty\('(--[\w-]+)'/g;
function undefinedVariables(css, others = []) {
  const known = new Set(inTheme.map(name => '--' + name));
  for (const text of [css, ...others]) for (const m of text.matchAll(SET)) known.add(m[1] ?? m[2]);
  return [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]).filter(name => !known.has(name));
}
check(
  'Not found: variable that nothing defines',
  undefinedVariables(
    styles.map(([, text]) => noComments(text)).join('\n'),
    sources.map(([, text]) => text),
  ),
);

// The browser enforces it as well
const POLICY = read(PAGE).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
// The whole text, because an additional rule could take back another one
const EXPECTED_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  'media-src blob: mediastream:',
  'worker-src blob:',
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ');
check('Not found: change of the policy', POLICY === EXPECTED_POLICY ? [] : ['expected "' + EXPECTED_POLICY + '", found "' + POLICY + '"']);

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
  ["const s = el('style');", 'inline style'],
  ["document.createElement('style')", 'inline style'],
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

check(
  'Counter-check: every color is found, nothing else',
  [
    ['a { color: #fff; }', 1],
    ['a { background: linear-gradient(red, #a1b2c3 55%); }', 2],
    ['a { color: oklch(70% 0.1 200); border: 1px solid White; }', 2],
    ['a { color: rgba(0, 0, 0, 0.5) }', 1],
    ['#fade { color: var(--red); } /* #fff */', 0],
    ['a:hover { color: transparent; border-color: currentColor; }', 0],
    ['a { width: calc(1px * tan(45deg)); grid-area: gold-row; }', 0],
  ]
    .filter(([css, n]) => [...values(css).matchAll(CSS_COLOR)].length !== n)
    .concat(
      [
        ["c.fillStyle = 'white';", 1],
        ["const a = '#a1b2c3', b = 'rgb(1, 2, 3)';", 2],
        ["return 'rgb(' + parts.join(',') + ')';", 0],
        ["p.ink(lock ? 'red' : 'amber'); byId('fade');", 0],
      ].filter(([js, n]) => [...js.matchAll(JS_COLOR)].length !== n),
    )
    .map(([text]) => text),
);
check(
  'Counter-check: a variable that nothing defines is found',
  undefinedVariables('a { --own: 1px; color: var(--comic-score); top: var(--own); left: var(--comic-scroe); }').join() === '--comic-scroe'
    ? []
    : ['--comic-scroe'],
);

process.exit(failed ? 1 : 0);
