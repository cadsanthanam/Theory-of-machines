// The shared choice radio is a 44 by 44 px target in every topic (master U6). jsdom has no layout, so the stylesheet is read.
import {it,expect} from 'vitest';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';

const root=join(import.meta.dirname,'../..');
const shared=readFileSync(join(root,'src/shared/learning/learning.css'),'utf8');
// Declarations of every rule whose selector list is exactly `selector` (outside or inside an at-rule).
const rules=(css:string,selector:string)=>[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(m=>m[1]!.trim().replace(/\s+/g,' ').endsWith(selector)).map(m=>m[2]!);
const decls=(body:string)=>Object.fromEntries(body.split(';').map(d=>d.split(':')).filter(d=>d.length>=2).map(([k,...v])=>[k!.trim(),v.join(':').trim()]));
const radio='.lrn-option input[type=radio]';

it('gives the shared choice radio a 44 by 44 px target, a focus ring and a forced-colours fallback',()=>{
  const [main]=rules(shared,radio);
  expect(main).toBeDefined();
  expect(decls(main!)).toMatchObject({width:'44px',height:'44px','min-height':'44px',margin:'0',padding:'0',border:'0',flex:'none',appearance:'none'});
  const [focus]=rules(shared,radio+':focus-visible');
  expect(decls(focus!)).toMatchObject({outline:'2px solid var(--focus)'});
  expect(shared).toMatch(/@media\(forced-colors:active\)\{\.lrn-option input\[type=radio\]\{appearance:auto;/);
  // A checked radio is drawn differently from an unchecked one.
  expect(rules(shared,radio+':checked')).toHaveLength(1);
});

it('matches any lesson-scoped rule for the same radio, so no topic changes size',()=>{
  const css:string[]=[];
  const walk=(dir:string)=>{for(const name of readdirSync(dir)){const p=join(dir,name);if(statSync(p).isDirectory())walk(p);else if(name.endsWith('.css'))css.push(readFileSync(p,'utf8'));}};
  walk(join(root,'topics'));
  const base=decls(rules(shared,radio)[0]!);
  // Lesson-scoped forms such as `.shaper-lesson .lrn-option input[type=radio]` or `.slider-lesson :is(.lrn-option,.sc-option) input[type=radio]`.
  const scopedRules=(text:string)=>[...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>/lrn-option/.test(m[1]!)&&/input\[type=radio\]\s*$/.test(m[1]!)&&!m[1]!.trim().startsWith('.lrn-option')).map(m=>m[2]!);
  for(const body of css.flatMap(scopedRules)){
    const scoped=decls(body);
    for(const key of ['width','height'])if(scoped[key]!==undefined)expect(scoped[key]).toBe(base[key]);
  }
});
