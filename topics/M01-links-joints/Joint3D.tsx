import {Canvas,useThree} from '@react-three/fiber';
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {BufferGeometry,Float32BufferAttribute,Vector3,DoubleSide,PerspectiveCamera,Line,LineBasicMaterial,Group} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {Joint,Pose,Vec} from './model';
import {geometry,threadPoints} from './jointGeometry';
import {poseMatrix} from './poseMatrix';

export type CameraMemory={position:Vec;target:Vec};
export type CameraAction='fit'|'front'|'top'|'side'|'iso'|'left'|'right'|'up'|'down'|'pan-left'|'pan-right'|'pan-up'|'pan-down'|'zoom-in'|'zoom-out';
export type SceneProps={joint:Joint;pose:Pose;memory:CameraMemory;action:{kind:CameraAction;serial:number}|null;onUnavailable:()=>void;onReady:()=>void};
function surfaces(joint:Joint,role:'fixed'|'moving'){
 const points:number[]=[];
 for(const f of geometry(joint))if(f.role===role)for(let i=1;i<f.points.length-1;i++)points.push(...f.points[0]!,...f.points[i]!,...f.points[i+1]!);
 const mesh=new BufferGeometry();mesh.setAttribute('position',new Float32BufferAttribute(points,3));mesh.computeVertexNormals();return mesh;
}
function CameraRig({memory,action,onUnavailable,onReady}:Pick<SceneProps,'memory'|'action'|'onUnavailable'|'onReady'>){
 const {camera,gl,invalidate,size}=useThree(),control=useRef<OrbitControls|null>(null),lastAction=useRef(action?.serial);
 useEffect(()=>{
  camera.up.set(0,0,1);camera.position.set(...memory.position);
  const orbit=new OrbitControls(camera,gl.domElement);control.current=orbit;
  orbit.target.set(...memory.target);orbit.enableDamping=false;orbit.minDistance=.065;orbit.maxDistance=1.5;
  const changed=()=>{memory.position=camera.position.toArray();memory.target=orbit.target.toArray();invalidate();};
  const lost=(event:Event)=>{event.preventDefault();onUnavailable();};
  gl.domElement.addEventListener('webglcontextlost',lost);orbit.addEventListener('change',changed);orbit.update();changed();onReady();
  return()=>{gl.domElement.removeEventListener('webglcontextlost',lost);orbit.removeEventListener('change',changed);orbit.dispose();control.current=null;};
 },[camera,gl,invalidate,memory,onUnavailable,onReady]);
 useEffect(()=>{
  const orbit=control.current;if(!orbit||!action||lastAction.current===action.serial)return;lastAction.current=action.serial;
  const direction=camera.position.clone().sub(orbit.target);
  const length=direction.length();
  const fit=.105/Math.sin(Math.atan(Math.tan(Math.PI/9)*Math.min(1,size.width/Math.max(1,size.height))))*1.13;
  const preset:Partial<Record<CameraAction,Vec>>={front:[0,-1,0],top:[0,-.00001,1],side:[1,0,0],iso:[1,-1,.8],fit:[1,-1,.8]};
  const vector=preset[action.kind];
  if(vector){orbit.target.set(0,0,0);camera.position.copy(new Vector3(...vector).normalize().multiplyScalar(fit));}
  else if(action.kind==='zoom-in'||action.kind==='zoom-out'){camera.position.copy(orbit.target).add(direction.setLength(Math.min(1.5,Math.max(.065,length*(action.kind==='zoom-in'?.8:1.25)))));}
  else if(action.kind.startsWith('pan-')){
   const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1);
   const delta=(action.kind.endsWith('left')?right.multiplyScalar(-1):action.kind.endsWith('right')?right:action.kind.endsWith('up')?up:up.multiplyScalar(-1)).multiplyScalar(length*.08);
   orbit.target.add(delta);camera.position.add(delta);
  }else{
   if(action.kind==='left'||action.kind==='right')direction.applyAxisAngle(new Vector3(0,0,1),action.kind==='left'?.15:-.15);
   else {const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0);direction.applyAxisAngle(right,action.kind==='up'?.12:-.12);}
   camera.position.copy(orbit.target).add(direction);
  }
  orbit.update();memory.position=camera.position.toArray();memory.target=orbit.target.toArray();invalidate();
 },[action,camera,invalidate,memory,size.width,size.height]);
 return null;
}
function Bodies({joint,pose}:Pick<SceneProps,'joint'|'pose'>){
 const group=useRef<Group>(null),{gl,scene,invalidate}=useThree();
 const fixed=useMemo(()=>surfaces(joint,'fixed'),[joint]),moving=useMemo(()=>surfaces(joint,'moving'),[joint]);
 const thread=useMemo(()=>new Line(new BufferGeometry().setFromPoints(threadPoints.map(v=>new Vector3(...v))),new LineBasicMaterial({color:0xf8fafc})),[]);
 const marker=useMemo(()=>new Line(new BufferGeometry().setFromPoints([new Vector3(),new Vector3(.025,0,0)]),new LineBasicMaterial({color:0xf59e0b})),[]);
 useEffect(()=>()=>{fixed.dispose();moving.dispose();},[fixed,moving]);
 useEffect(()=>()=>{thread.geometry.dispose();thread.material.dispose();marker.geometry.dispose();marker.material.dispose();},[thread,marker]);
 useLayoutEffect(()=>{
  if(group.current){group.current.matrix.copy(poseMatrix(pose));group.current.matrixWorldNeedsUpdate=true;invalidate();}
 },[pose,invalidate]);
 useEffect(()=>{
  const previous=scene.onAfterRender;
  scene.onAfterRender=(...args)=>{
   previous.apply(scene,args);
   if(!group.current)return;
   const d=gl.domElement.dataset;
   d.poseMatrix=JSON.stringify(group.current.matrixWorld.elements);
   d.drawCalls=String(gl.info.render.calls);d.triangles=String(gl.info.render.triangles);
   d.renderCount=String(Number(d.renderCount??0)+1);d.geometries=String(gl.info.memory.geometries);d.textures=String(gl.info.memory.textures);
  };
  return()=>{scene.onAfterRender=previous;};
 },[scene,gl]);

 return <><ambientLight intensity={1.3}/><directionalLight position={[.15,-.2,.25]} intensity={2.2}/><directionalLight position={[-.2,.1,.1]} intensity={.8}/>
 <mesh geometry={fixed}><meshStandardMaterial color={0x64748b} side={DoubleSide} roughness={.8}/></mesh>
 <group ref={group} matrixAutoUpdate={false}><mesh geometry={moving}><meshStandardMaterial color={0x1677c8} side={DoubleSide} roughness={.55}/></mesh>{joint==='H'&&<primitive object={thread}/>}<primitive object={marker}/></group>
 <axesHelper args={[.058]}/></>;
}
function Unavailable({notify}:{notify:()=>void}){useEffect(()=>{notify();},[notify]);return <p>WebGL 2 is not available.</p>;}
export default function Joint3D(props:SceneProps){
 const maxDpr=window.matchMedia('(max-width: 600px), (pointer: coarse)').matches?1.5:2;
 const camera=useMemo(()=>new PerspectiveCamera(40,1,.001,5),[]);
 return <div className="joint-stage" data-testid="joint-3d-stage" role="img" aria-label="Interactive three-dimensional joint. Fixed body grey; moving body blue. World axes x red, y green, z blue."><Canvas camera={camera} dpr={[1,maxDpr]} frameloop="demand" gl={{antialias:true,alpha:true}} fallback={<Unavailable notify={props.onUnavailable}/>}>
 <CameraRig memory={props.memory} action={props.action} onUnavailable={props.onUnavailable} onReady={props.onReady}/>
 <Bodies joint={props.joint} pose={props.pose}/>
 </Canvas></div>;
}
