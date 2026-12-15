// S3: a request is admitted only if its generation and canonical identity still match.
// AbortSignal permits a future worker-backed builder to cancel; Web Crypto itself cannot abort.
import {canonicalJson,immutableJson,snapshotIdentity} from './scientific-run';
import type {Run,Snapshot} from './scientific-run';

export type RunBuilder<P,O>=(input:Snapshot<P>,signal:AbortSignal)=>Promise<Run<P,O>>;
export type Admission<P,O>={kind:'admitted';run:Run<P,O>}|
  {kind:'obsolete'}|{kind:'failed';message:string};

export class LatestRunAdmission<P,O>{
  private sequence=0;
  private active:AbortController|null=null;
  cancel():void{
    this.sequence++;
    this.active?.abort();
    this.active=null;
  }
  async request(snapshot:Snapshot<P>,build:RunBuilder<P,O>):Promise<Admission<P,O>>{
    this.cancel();
    const sequence=this.sequence,controller=new AbortController();
    this.active=controller;
    const isCurrent=()=>sequence===this.sequence&&!controller.signal.aborted;
    try{
      const input=immutableJson(snapshot),key=canonicalJson(input);
      const [expected,run]=await Promise.all([snapshotIdentity(input),build(input,controller.signal)]);
      if(!isCurrent()) return {kind:'obsolete'};
      if(run.runId!==expected||canonicalJson(run.input)!==key)
        throw Error('Scientific run identity does not match the requested input.');
      return {kind:'admitted',run:immutableJson(run)};
    }catch(error){
      if(!isCurrent())return {kind:'obsolete'};
      return {kind:'failed',message:error instanceof Error?error.message:'Scientific calculation failed.'};
    }finally{
      if(isCurrent())this.active=null;
    }
  }
}
