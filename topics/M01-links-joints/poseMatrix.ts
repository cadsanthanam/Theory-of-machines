import type {Pose} from './model';
import {Matrix4} from 'three';
// Row-major mathematical [R p; 0 0 0 1], Three stores it column-major.
export function poseMatrix(p:Pose):Matrix4 {
 const [a,b,c]=p.R,[x,y,z]=p.pM;
 return new Matrix4().set(a[0],a[1],a[2],x,b[0],b[1],b[2],y,c[0],c[1],c[2],z,0,0,0,1);
}
