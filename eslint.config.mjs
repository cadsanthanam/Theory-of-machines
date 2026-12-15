import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default [
  {ignores:['node_modules/**','dist/**','w1-evidence/**','local-evidence/**','preview/**','archive/**','topics/M03-four-bar/tests/**','tests/preview*','src/course-catalogue.ts','src/topic-registry.ts']},
  {files:['scripts/**/*.mjs','tests/bootstrap/**/*.mjs','*.config.mjs'],...js.configs.recommended,languageOptions:{globals:{console:'readonly',process:'readonly',Buffer:'readonly',URL:'readonly',setTimeout:'readonly',clearTimeout:'readonly'}}},
  ...tseslint.config({files:['**/*.ts','**/*.tsx'],extends:[js.configs.recommended,...tseslint.configs.recommended]})
];
