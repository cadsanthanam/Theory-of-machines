// The run adapter for a model whose input is not a flat list of numbers (used by M02 and M03): the same identity, refusals and queries as the flat one.
import {describe,expect,it} from 'vitest';
import {defineStaticRun,defineStructuredStaticRun,defineStructuredSweptRun,wholeRange,wholeRangeWith} from '../../src/shared/plant/bench/runAdapter';

type Bars=Readonly<{barsM:readonly number[]}>;
const place={label:'place',unitSI:'1',minSI:0,maxSI:1} as const;
/** Records every bar to the whole millimetre, and refuses a list without bars. */
const read=(raw:unknown)=>{
  const bars=(raw as {barsM?:unknown}|null)?.barsM;
  return Array.isArray(bars)&&bars.length>0?{ok:true as const,value:{barsM:bars.map(b=>Math.round(b*1000)/1000)}}:{ok:false as const,diagnostics:[{code:'no-bars',message:'There must be at least one bar.',fields:['barsM']}]};
};
const common={topicId:'K99',modelVersion:'0.1.0',conventionId:'K-xy-ccw-v1',parameters:{barsM:{label:'bars',unitSI:'m'}},solver:{method:{label:'method',unitSI:'',value:'sum'}},read} as const;
const total=(p:Bars)=>p.barsM.reduce((s,b)=>s+b,0);
const make=(apiVersion:string)=>defineStructuredStaticRun<Bars,{totalM:number}>({...common,modelId:'bars',upstream:[{topicId:'M03',apiVersion}],solve:p=>({status:'valid',data:{totalM:total(p)},diagnostics:[]})});
const swept=defineStructuredSweptRun<Bars,unknown,{atM:number}>({...common,modelId:'bars-swept',upstream:[],coordinate:place,solve:()=>wholeRange(place,false),at:(p,x)=>({status:'valid',data:{atM:x*total(p)},diagnostics:[]})});

describe('structured run adapter',()=>{
  it('records, hashes and solves the value the model read, so equal readings give one run ID',async()=>{
    const a=await make('0.1.0').run({barsM:[0.03,0.06]}),b=await make('0.1.0').run({barsM:[0.0300000001,0.06]});
    expect(a.input).toEqual({topicId:'K99',modelId:'bars',modelVersion:'0.1.0',schemaVersion:1,conventionId:'K-xy-ccw-v1',parametersSI:{barsM:[0.03,0.06]},solverConfig:{method:'sum',modelM03:'0.1.0'}});
    expect(a.result.data).toEqual({totalM:0.09});expect(b.runId).toBe(a.runId);
    expect((await make('0.1.0').run({barsM:[0.06,0.03]})).runId).not.toBe(a.runId);
    expect((await make('0.1.1').run({barsM:[0.03,0.06]})).runId).not.toBe(a.runId);
  });
  it('a refusal carries the diagnostics of the reader and nothing else; values that are not finite JSON never reach it',async()=>{
    const {model,run,snapshot}=make('0.1.0'),good=snapshot({barsM:[0.03]});
    expect(model.solve({...good,parametersSI:{barsM:[]}})).toEqual({status:'invalid-input',diagnostics:[{code:'no-bars',message:'There must be at least one bar.',fields:['barsM']}]});
    expect(model.solve({...good,parametersSI:{barsM:[NaN]}}).diagnostics[0]!.code).toBe('not-finite-json');
    expect(model.solve({...good,solverConfig:{}}).status).toBe('unsupported');
    await expect(run({barsM:[]})).rejects.toMatchObject({status:'invalid-input'});
  });
  it('a swept one answers inside its coordinate and refuses outside it; the source gives units and a capture',async()=>{
    const input={barsM:[0.1]},run=await swept.run(input);
    expect(swept.model.query(run,0.5).data).toEqual({atM:0.05});expect(swept.model.query(run,1.1).diagnostics[0]!.code).toBe('outside-coordinate-range');
    const source=swept.source(input);
    expect(source.parameters.barsM!.unitSI).toBe('m');expect(source.coordinate).toBe(place);expect((await source.capture()).runId).toBe(run.runId);
  });
  it('a flat input keeps the run ID of its snapshot written by hand',async()=>{
    const flat=defineStaticRun({topicId:'K99',modelId:'typed',modelVersion:'0.1.0',conventionId:'K-xy-ccw-v1',parameters:{gapM:{label:'gap',unitSI:'m'}},solver:{},upstream:[],refuse:()=>null,solve:(p:{gapM:number})=>({status:'valid',data:p,diagnostics:[]})});
    expect((await flat.run({gapM:0.1})).runId).toBe('d57ee759ae1413c9c0881a7d9fbbe82d473e64afdc1dbf8bc5203de455a7bd04');
  });
  it('wholeRangeWith is wholeRange with the results of the model beside it',()=>{
    const range=wholeRange(place,true);
    expect(wholeRangeWith(place,true,{strokeM:0.2})).toEqual({...range,data:{...range.data,results:{strokeM:0.2}}});
  });
});
