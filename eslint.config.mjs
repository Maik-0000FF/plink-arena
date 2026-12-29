// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import { Linter } from 'eslint';
import { includeIgnoreFile } from 'eslint/config';
import globals from 'globals';

const ROOT = new URL('./', import.meta.url),
  VENDOR = 'js/vendor/',
  read = file => readFileSync(new URL(file, ROOT), 'utf8');

/* The scripts of the game are no modules: what one of them defines at the top, all others can use.
   So each script is told the names of the others, taken from the scripts that index.html loads.
   Found                                              Reported by
   name that no script defines                        no-undef
   name that two scripts define                       no-redeclare
   constant or function that another script assigns   no-global-assign
   name at the top that no script uses                game/unused */
const FILES = [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
function scopeOf(file) {
  const linter = new Linter(),
    [broken] = linter.verify(read(file), { languageOptions: { sourceType: 'script' } });
  if (broken) throw new Error(`${file}:${broken.line} ${broken.message}`);
  return linter.getSourceCode().scopeManager.globalScope;
}
const SCRIPTS = FILES.map(file => {
  const scope = scopeOf(file);
  return {
    file,
    // Only names defined with let may be assigned elsewhere
    names: scope.variables.filter(v => v.defs.length).map(v => [v.name, v.defs[0].parent?.kind === 'let' ? 'writable' : 'readonly']),
    // Assigning a value alone is no use
    used: new Set([
      ...scope.through.filter(r => r.isRead()).map(r => r.identifier.name),
      ...scope.variables.filter(v => v.references.some(r => r.isRead())).map(v => v.name),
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

export default [
  // Local notes are listed only there
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', ROOT))),
  { ignores: [`${VENDOR}**`] },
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
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-throw-literal': 'error',
    },
  },
  ...SCRIPTS.filter(s => !s.file.startsWith(VENDOR)).map(({ file }) => ({
    files: [file],
    plugins: { game: { rules: { unused } } },
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...Object.fromEntries(SCRIPTS.filter(s => s.file !== file).flatMap(s => s.names)) },
    },
    // Names at the top are left to game/unused
    rules: { 'no-unused-vars': ['error', { vars: 'local' }], 'game/unused': 'error', 'no-console': 'error' },
  })),
  {
    files: ['tests/**/*.js'],
    // The tests put stand-ins in place of the last two
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, setTimeout: 'writable', localStorage: 'writable' } },
  },
  { files: ['*.mjs'], languageOptions: { globals: { ...globals.node } } },
];
