import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('declares the top-level configuration required by non-interactive wrangler preview', () => {
  const path = 'wrangler.jsonc';
  const { config, error } = ts.parseConfigFileTextToJson(path, readFileSync(path, 'utf8'));
  expect(error).toBeUndefined();
  // A deploy dry run can pass while branch previews fail. An empty object is valid.
  expect(config.previews, 'Restore the top-level "previews": {} for Worker Previews').toBeTypeOf('object');
  expect(config.previews).not.toBeNull();
  expect(Array.isArray(config.previews)).toBe(false);
});
