import type {PlanarEvidenceDiagram} from './notebook-codec';
type Point=readonly [number,number];
// Presentation-only equal-aspect mapping. No kinematic calculations or inferred anchors.
export function planarProjection(diagram:PlanarEvidenceDiagram){
 const points=[diagram.origin,...diagram.anchors];
 if(diagram.frame!=='xy'||diagram.unit!=='m'||diagram.anchors.length!==diagram.anchorLabels.length||points.length>257||points.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v))))throw Error('Invalid recorded planar geometry.');
 const edges=diagram.edges??diagram.anchors.map((_,i)=>[0,i+1] as const);
 if(edges.length>512||edges.some(e=>e.length!==2||e[0]===e[1]||e.some(i=>!Number.isInteger(i)||i<0||i>=points.length)))throw Error('Invalid recorded planar topology.');
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 const range=Math.max(xmax-xmin,ymax-ymin);
 if(!Number.isFinite(range))throw Error('Unrepresentable planar diagram range.');
 const scale=range===0?1:Math.min(160,140)/range;
 if(!Number.isFinite(scale))throw Error('Unrepresentable planar diagram scale.');
 const cx=xmin+(xmax-xmin)/2,cy=ymin+(ymax-ymin)/2;
 const project=(p:Point):Point=>[100+(p[0]-cx)*scale,90-(p[1]-cy)*scale];
 const projected=points.map(project);
 return {origin:projected[0]!,anchors:projected.slice(1),segments:edges.map(([a,b])=>[projected[a]!,projected[b]!] as const)};
}
