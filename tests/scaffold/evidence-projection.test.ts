import {it,expect} from 'vitest';
import {planarProjection} from '../../src/shared/evidence-projection';
import type {PlanarEvidenceDiagram} from '../../src/shared/notebook-codec';
const diagram:PlanarEvidenceDiagram={frame:'xy',unit:'m',label:'Planar pose',origin:[1,2],anchors:[[2,2],[1,3]],anchorLabels:['A','B']};
it('uses equal-scale x-y geometry and does not assume spatial z',()=>{
 const p=planarProjection(diagram);
 expect(p.anchors[0]![0]-p.origin[0]).toBeCloseTo(p.origin[1]-p.anchors[1]![1],12);
 expect(p.anchors[0]![1]).toBe(p.origin[1]);expect(p.anchors[1]![0]).toBe(p.origin[0]);
});
it('rejects invalid recorded coordinates',()=>{
 expect(()=>planarProjection({...diagram,anchors:[[Infinity,1]]})).toThrow();
 expect(()=>planarProjection({...diagram,anchorLabels:[]})).toThrow();
});

it('preserves explicit owner topology and does not invent a connection to an observation point',()=>{
 const p=planarProjection({...diagram,edges:[[1,2]]});
 expect(p.segments).toEqual([[p.anchors[0],p.anchors[1]]]);
 expect(planarProjection({...diagram,edges:[]}).segments).toEqual([]);
 expect(()=>planarProjection({...diagram,edges:[[0,3]]})).toThrow();
 expect(()=>planarProjection({...diagram,edges:[[1,1]]})).toThrow();
 expect(()=>planarProjection({...diagram,edges:[[0,1.5]]})).toThrow();
});
