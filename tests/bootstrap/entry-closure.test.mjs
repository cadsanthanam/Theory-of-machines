import { describe, it, expect } from 'vitest';
import { entryClosure, staticImports } from '../../scripts/entry-closure.mjs';

const html = '<script type="module" crossorigin src="./assets/index-a.js"></script><link rel="stylesheet" href="./assets/index-a.css">';

describe('entry closure for the home bundle budget', () => {
  it('follows static imports but not dynamic import() chunks', () => {
    const files = {
      'assets/index-a.js': 'import{a}from"./vendor-b.js";const lazy=()=>import("./Plant-c.js");',
      'assets/vendor-b.js': 'export*from"./shared-d.js";export const a=1;',
      'assets/shared-d.js': 'export const d=2;',
      'assets/Plant-c.js': 'import{t}from"./three-e.js";export default t;',
      'assets/three-e.js': 'export const t=3;',
    };
    const closure = entryClosure(html, p => files[p]);
    expect([...closure].sort()).toEqual(['assets/index-a.css', 'assets/index-a.js', 'assets/shared-d.js', 'assets/vendor-b.js']);
  });
  it('resolves relative specifiers from the importing file and ignores preload dependency lists', () => {
    expect(staticImports('import"./x.js";const m=["assets/y.js"];', 'assets/i.js')).toEqual(['assets/x.js']);
    expect(staticImports('const l=()=>import("./z.js")', 'assets/i.js')).toEqual([]);
  });
});
