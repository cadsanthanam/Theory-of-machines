import {it,expect} from 'vitest';
import {backupParts,csv,mergeRecords,parseBackup,validateRecord,validateRecordSet,utf8Size,IMPORT_CAP,NOTEBOOK_CAP} from '../../src/shared/notebook-codec';
import type {ReviewRecord} from '../../src/shared/notebook-codec';
const row=(n:number,data:unknown={x:'value'}):ReviewRecord=>({
 id:'00000000-0000-4000-8000-'+n.toString(16).padStart(12,'0'),topic:'Example topic',
 kind:'note',created:'2026-12-03T12:00:00.000Z',note:'μ note',data
});
it('round trips exact record identities and Unicode in the existing v2 envelope',()=>{
 const records=[row(1),row(2,{value:'° μ 中文'})];
 expect(parseBackup(backupParts(records)[0]!)).toEqual(records);
 expect(Object.isFrozen(validateRecord(records[0]).data)).toBe(true);
});
it('merges idempotently and rejects conflicting or duplicate record IDs',()=>{
 const records=[row(1),row(2)];
 expect(mergeRecords(records,[row(2),row(3)])).toEqual({records:[...records,row(3)],added:1});
 expect(()=>mergeRecords(records,[row(1,{changed:true})])).toThrow(/Conflicting/);
 expect(()=>validateRecordSet([row(1),row(1)])).toThrow(/Duplicate/);
});
it('rejects invalid envelope, timestamps, unsafe keys, nonfinite and oversized data',()=>{
 expect(()=>parseBackup('{"schema":"tomm-review-notebook","version":99,"records":[]}')).toThrow();
 expect(()=>parseBackup(' '.repeat(IMPORT_CAP+1))).toThrow(/5 MiB/);
 expect(()=>validateRecord({...row(1),created:'2026-02-30T12:00:00.000Z'})).toThrow();
 expect(()=>validateRecord(row(1,JSON.parse('{"__proto__":{"polluted":true}}')))).toThrow();
 expect(()=>validateRecord(row(1,{x:Infinity}))).toThrow();
 expect(()=>validateRecord(row(1,{x:'a'.repeat(256*1024)}))).toThrow();
 let nested:unknown={};for(let i=0;i<30;i++)nested={nested};
 expect(()=>validateRecord(row(1,nested))).toThrow();
});
it('partitions a UTF-8 backup larger than 5 MiB into independently importable parts',()=>{
 const records=Array.from({length:40},(_,i)=>row(i+1,{x:'μ'.repeat(75000)}));
 const parts=backupParts(records);
 expect(parts.length).toBeGreaterThan(1);
 expect(parts.every(part=>utf8Size(part)<=IMPORT_CAP)).toBe(true);
 expect(parts.flatMap(parseBackup)).toEqual(records);
 const big=Array.from({length:80},(_,i)=>row(i+1,{x:'a'.repeat(140000)}));
 expect(utf8Size(JSON.stringify(big))).toBeGreaterThan(NOTEBOOK_CAP);
 expect(()=>validateRecordSet(big)).toThrow(/capacity/);
});
it('quotes CSV and prevents formula injection without altering negative numeric data',()=>{
 expect(csv([['=1+2','  @SUM(A1)','a,"b"',-3.125]])).toBe('"\'=1+2","\'  @SUM(A1)","a,""b""",-3.125\r\n');
 expect(()=>csv([[NaN]])).toThrow();
});
