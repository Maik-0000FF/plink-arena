// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import { Linter } from 'eslint';
import { includeIgnoreFile } from 'eslint/config';
import globals from 'globals';

const ROOT = new URL('./', import.meta.url),
  read = file => readFileSync(new URL(file, ROOT), 'utf8'),
  ignored = file => includeIgnoreFile(fileURLToPath(new URL(file, ROOT)));

/* The scripts of the game are no modules: what one of them defines at the top, all others can use.
   So each script is told the names of the others, taken from the scripts that index.html loads.
   Found                                                    Reported by
   name that no script defines                              no-undef
   name of the browser that is an ordinary word as well     no-restricted-globals
   name that two scripts define                             no-redeclare
   constant or function that another script assigns         no-global-assign
   name at the top that no script uses                      game/unused
   the same, but it calls itself or is only counted up      game/unused */
const FILES = [
  ...read('index.html')
    .replace(/<!--[\s\S]*?-->/g, '')
    .matchAll(/<script src="([^"]+)"/g),
].map(m => m[1]);
function scopeOf(file) {
  const linter = new Linter(),
    // Without rules every comment that turns one off would count as unused
    options = { languageOptions: { sourceType: 'script' }, linterOptions: { reportUnusedDisableDirectives: 'off' } },
    [broken] = linter.verify(read(file), options);
  if (broken) throw new Error(`${file}:${broken.line} ${broken.message}`);
  return linter.getSourceCode().scopeManager.globalScope;
}
// Changing a value alone is no use: x = 1, x++ or x += 1 as a statement of its own
const isUse = ref => ref.isRead() && !(ref.isWrite() && ref.identifier.parent.parent.type === 'ExpressionStatement'),
  within = (node, { range }) => node.range[0] <= range[0] && range[1] <= node.range[1];
const SCRIPTS = FILES.map(file => {
  const scope = scopeOf(file),
    own = scope.variables.filter(v => v.defs.length);
  return {
    file,
    // Only names defined with let may be assigned elsewhere
    names: own.map(v => [v.name, v.defs[0].parent?.kind === 'let' ? 'writable' : 'readonly']),
    used: new Set([
      ...scope.through.filter(isUse).map(r => r.identifier.name),
      // A function that only calls itself is not used
      ...own.filter(v => v.references.some(r => isUse(r) && !v.defs.some(d => within(d.node, r.identifier)))).map(v => v.name),
    ]),
  };
});
const unused = {
  create: context => ({
    'Program:exit'() {
      for (const v of context.sourceCode.scopeManager.globalScope.variables)
        if (v.defs.length && !SCRIPTS.some(s => s.used.has(v.name)))
          context.report({ node: v.defs[0].name, message: `'${v.name}' is not used by any script.` });
    },
  }),
};

// Ordinary words that the browser defines as well. Without this rule a forgotten definition would go unnoticed.
// The game takes location and screen from the browser, so they are missing here
const WORDS = (
  'blur close closed confirm event external find focus frames history length menubar moveBy moveTo name open opener ' +
  'origin parent print prompt scroll scrollBy scrollTo self status stop toolbar top'
)
  .split(' ')
  .map(name => ({ name, message: `If the browser is meant, write window.${name}.` }));

export default [
  // Local notes and the library are listed only there
  ignored('.gitignore'),
  ignored('.prettierignore'),
  js.configs.recommended,
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    rules: {
      'eqeqeq': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-var': 'error',
      // Reports a shared variable that only another script changes. Turn it off for that line then
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-throw-literal': 'error',
    },
  },
  ...SCRIPTS.map(({ file }) => ({
    files: [file],
    plugins: { game: { rules: { unused } } },
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...Object.fromEntries(SCRIPTS.filter(s => s.file !== file).flatMap(s => s.names)) },
    },
    // Names at the top are left to game/unused
    rules: {
      'no-unused-vars': ['error', { vars: 'local' }],
      'game/unused': 'error',
      'no-restricted-globals': ['error', ...WORDS],
      'no-console': 'error',
    },
  })),
  {
    files: ['tests/**/*.js'],
    // The tests put stand-ins in place of the last two
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, setTimeout: 'writable', localStorage: 'writable' } },
  },
  { files: ['*.mjs'], languageOptions: { globals: { ...globals.node } } },
];
