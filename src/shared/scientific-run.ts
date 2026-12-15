// Master S2: canonical JSON, immutable snapshots and deterministic input identity.
// This module is model-neutral. Models own validation, solve and query semantics.
export type Failure = 'invalid-input' | 'infeasible' | 'singular' | 'underdetermined' | 'unsupported' | 'nonconverged';
export type Status = 'valid' | 'event-limited' | Failure;
export type Diagnostic = { code:string; message:string; fields:string[] };
export type Numeric = {valueSI:number;unitSI:string;status:'valid'} |
  {valueSI:null;unitSI:string;status:Failure;reason:string};
export type Snapshot<P> = Readonly<{
  topicId:string; modelId:string; modelVersion:string; schemaVersion:number;
  conventionId:string; parametersSI:P; solverConfig:Readonly<Record<string,unknown>>;
}>;
export type Outcome<T> = {status:'valid'|'event-limited';data:T;diagnostics:Diagnostic[]} |
  {status:Failure;data?:Partial<T>;diagnostics:Diagnostic[]};
export type Run<P,O> = Readonly<{runId:string;input:Snapshot<P>;result:Outcome<O>}>;
export interface ModelBase<P,O> {
  validate(rawSI:unknown):{ok:true;value:P}|{ok:false;diagnostics:Diagnostic[]};
  solve(input:Snapshot<P>):Outcome<O>;
}
export type Model<P,O,Q> = ModelBase<P,O> & (
  {kind:'static'} | {kind:'swept';query(run:Run<P,O>,coordinateSI:number):Outcome<Q>}
);

// Do not reconstruct an object and stringify it: integer keys would be reordered.
export function canonicalJson(value:unknown):string {
  const active=new Set<object>();
  function visit(v:unknown):string {
    if(v===null || typeof v==='boolean' || typeof v==='string') return JSON.stringify(v);
    if(typeof v==='number'){
      if(!Number.isFinite(v)) throw Error('Nonfinite number in snapshot.');
      return JSON.stringify(v);
    }
    if(typeof v!=='object') throw Error('Non-JSON value in snapshot.');
    if(active.has(v)) throw Error('Cyclic snapshot.');
    active.add(v);
    try{
      if(Object.getOwnPropertySymbols(v).length) throw Error('Symbol key in snapshot.');
      if(Array.isArray(v)){
        if(Object.getPrototypeOf(v)!==Array.prototype ||
           Object.getOwnPropertyNames(v).length!==v.length+1) throw Error('Invalid snapshot array.');
        const parts:string[]=[];
        for(let i=0;i<v.length;i++){
          const d=Object.getOwnPropertyDescriptor(v,String(i));
          if(!d||!d.enumerable||!Object.hasOwn(d,'value')) throw Error('Sparse or non-JSON array.');
          parts.push(visit(d.value));
        }
        return '['+parts.join(',')+']';
      }
      if(Object.getPrototypeOf(v)!==Object.prototype) throw Error('Non-plain snapshot object.');
      const parts:string[]=[];
      for(const key of Object.getOwnPropertyNames(v).sort()){
        const d=Object.getOwnPropertyDescriptor(v,key)!;
        if(!d.enumerable||!Object.hasOwn(d,'value')) throw Error('Non-JSON object property.');
        parts.push(JSON.stringify(key)+':'+visit(d.value));
      }
      return '{'+parts.join(',')+'}';
    }finally{active.delete(v);}
  }
  return visit(value);
}
export function immutableJson<T>(value:T):T {
  const copy:unknown=JSON.parse(canonicalJson(value));
  function freeze(v:unknown):void{
    if(v!==null&&typeof v==='object'){
      Object.values(v).forEach(freeze);
      Object.freeze(v);
    }
  }
  freeze(copy);
  return copy as T;
}
export async function snapshotIdentity(input:unknown):Promise<string>{
  const bytes=new TextEncoder().encode(canonicalJson(input));
  if(!globalThis.crypto?.subtle) throw Error('Secure snapshot identity is unavailable.');
  const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
// The model-owned callback validates the complete snapshot before any hash or solve.
export async function createRun<P,O>(
  raw:unknown, validateSnapshot:(raw:unknown)=>Snapshot<P>,
  solve:(input:Snapshot<P>)=>Outcome<O>
):Promise<Run<P,O>>{
  const input=immutableJson(validateSnapshot(immutableJson(raw)));
  const runId=await snapshotIdentity(input);
  const result=immutableJson(solve(input));
  return Object.freeze({runId,input,result});
}
