// Equal-aspect frame, independent of analytic solution. Only visible learner geometry is admitted.
import type {DyadParameters,Point} from './model';
import type {Construction} from './construction';
export type DrawingFrame=Readonly<{cx:number;cy:number;scale:number;span:number}>;
export type VisibleDrawing=Readonly<{parameters:DyadParameters;construction:Construction}>;
export const STAGE={width:640,height:420,left:12,right:628,top:12,bottom:374,cx:320,cy:193} as const;
export function fitDrawing(drawings:readonly VisibleDrawing[]):DrawingFrame{
 const points:Point[]=[];
 for(const {parameters:p,construction:c} of drawings){
  points.push(...p.pointsSI);
  for(const ch of c.chords){if(ch.midpoint)points.push(ch.midpoint);if(ch.line)points.push(ch.line.point);}
  if(c.center)points.push(c.center.point);
  if(c.circle){const [x,y]=c.circle.center,r=c.circle.radiusM;points.push([x-r,y-r],[x+r,y+r]);}
 }
 if(!points.length)throw Error('No visible geometry.');
 const xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const scale=Math.min(568/Math.max(.02,Math.max(...xs)-Math.min(...xs)),314/Math.max(.02,Math.max(...ys)-Math.min(...ys)));
 return {cx,cy,scale,span:Math.max(STAGE.width,STAGE.height)/scale};
}
export function transformFrame(base:DrawingFrame,zoom:number,pan:Point):DrawingFrame{
 if(!Number.isFinite(zoom)||zoom<=0||!pan.every(Number.isFinite))throw Error('Invalid view.');
 const scale=base.scale*zoom;
 return {cx:base.cx+pan[0],cy:base.cy+pan[1],scale,span:Math.max(STAGE.width,STAGE.height)/scale};
}
export function worldToStage(p:Point,f:DrawingFrame):Point{return [STAGE.cx+(p[0]-f.cx)*f.scale,STAGE.cy-(p[1]-f.cy)*f.scale];}
export function stageToWorld(p:Point,f:DrawingFrame):Point{return [f.cx+(p[0]-STAGE.cx)/f.scale,f.cy-(p[1]-STAGE.cy)/f.scale];}
