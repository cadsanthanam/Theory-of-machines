import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {concepts,gists,glossary,objectives,recall,activityIds,workedIds,practiceIds,questionIds,learningMap,activities,worked,practice,questions} from '../lesson';
import {renderToStaticMarkup} from 'react-dom/server';
import {matchesComparison,checkAnswer,checkModelAnswer,feedbackFor,inspectNotebookRecord} from '../evidence';
import {makeCase,home,pose,jointKeys} from '../model';
import {checkFeedback} from '../QuickCheck';
import {Assembly,PairTable} from '../Figures';
import {instruction,observation} from '../TryJoint';
it('maps all four objectives to distinct stable tasks, practice and assessment identifiers',()=>{
 const ids=[...activityIds,...workedIds,...practiceIds,...questionIds];
 expect(new Set(ids).size).toBe(20);
 expect([activities.length,worked.length,practice.length,questions.length]).toEqual([4,4,4,8]);
 expect(learningMap.flatMap(x=>x.questions).sort()).toEqual([...questionIds].sort());
 expect(learningMap.map(x=>x.activity).sort()).toEqual([...activityIds].sort());
 expect(learningMap.map(x=>x.worked).sort()).toEqual([...workedIds].sort());
 expect(learningMap.map(x=>x.practice).sort()).toEqual([...practiceIds].sort());
});
it('requires non-home target poses for independent-motion comparisons',()=>{
 for(const j of jointKeys)expect(matchesComparison(j,pose(home(j)))).toBe(false);
 expect(matchesComparison('R',pose(makeCase('R',{gRad:Math.PI/4})))).toBe(true);
 expect(matchesComparison('P',pose(makeCase('P',{sM:.01})))).toBe(true);
 expect(matchesComparison('C',pose(makeCase('C',{gRad:Math.PI/4,sM:.01})))).toBe(true);
 expect(matchesComparison('C',pose(makeCase('C',{gRad:Math.PI/4})))).toBe(false);
 expect(matchesComparison('H',pose(makeCase('H',{gRad:Math.PI/4})))).toBe(false);
});
it('grades numerical response against the admitted pose rather than a duplicated answer constant',()=>{
 const p=pose(makeCase('H',{gRad:4*Math.PI/3}));
 expect(checkModelAnswer(6,['8','1','5'],p)).toBe(true);
 expect(checkModelAnswer(6,['8','1','5'])).toBe(false);
 expect(checkModelAnswer(6,['8','1','5'],pose(home('H')))).toBe(false);
 const c=pose(makeCase('C',{gRad:-Math.PI/4,sM:-.018}));
 expect(checkModelAnswer(7,['2','4','No'],c)).toBe(true);
 expect(checkModelAnswer(7,['2','4','Yes'],c)).toBe(false);
});
it('retains pre-F04 evidence without awarding current-version progress',async()=>{
 const saved=JSON.parse(readFileSync(new URL('./fixtures/records-0.2.0.json',import.meta.url),'utf8')) as {data:{scientific:object}}[];
 const capture={...saved[6]!.data.scientific,contentVersion:'0.1.0'};
 const record={id:'00000000-0000-4000-8000-000000000001',topic:'Links, joints and constrained motion',kind:'attempt' as const,created:'2026-12-03T12:00:00.000Z',note:'Question 7: Correct',data:{schemaVersion:2,topicId:'M01',contentVersion:'0.1.0',modelVersion:'0.1.0',appCommit:'a'.repeat(40),question:7,correct:true,response:['8','1','5'],scientific:capture}};
 const old=await inspectNotebookRecord(record);expect(old.historical).toBe(true);expect(old.correctQuestion).toBeUndefined();
});

const asked=[...practice,...questions];
it('names the slip behind every wrong option, with a different sentence for each, and never the general reply',()=>{
 let wrong=0;
 for(const e of asked){
  expect(e.fields.length).toBeGreaterThan(0);
  const right=e.fields.map(f=>String(f.value));
  expect(checkAnswer(e,right),e.prompt).toBe(true);expect(feedbackFor(e,right)).toEqual([]);
  for(const [i,f] of e.fields.entries()){
   const says=(f.options??f.slips.map(s=>String(s.answer))).filter(o=>!checkAnswer(e,right.map((v,k)=>k===i?o:v))).map(o=>{
    const reply=feedbackFor(e,right.map((v,k)=>k===i?o:v));
    expect(reply,e.prompt+' / '+o).toHaveLength(1);expect(reply[0]).not.toContain('This number does not fit');
    expect(reply[0]!.length).toBeGreaterThan(40);wrong++;return reply[0]!;
   });
   expect(says.length,f.label).toBeGreaterThan(0);expect(new Set(says).size,f.label+': '+e.prompt).toBe(says.length);
   if(f.options)expect(says).toHaveLength(f.options.length-1);
  }
 }
 expect(wrong).toBe(asked.flatMap(e=>e.fields).reduce((n,f)=>n+f.slips.length,0)); // no authored slip is unreachable
 for(const a of activities)for(const o of a.options)expect(checkFeedback(a,o)).toBe(o===a.answer?'Correct. '+a.explanation:'Not quite. '+a.slips.find(s=>s.answer===o)!.says);
});
it('answers an unknown number with the hint, and names each wrong field when there are several',()=>{
 expect(feedbackFor(practice[2]!,['-123','1'])).toEqual(['Signed angle (degrees): This number does not fit. '+practice[2]!.hint]);
 const two=feedbackFor(practice[2]!,['270','2']);
 expect(two).toHaveLength(2);expect(two[0]).toMatch(/^Signed angle \(degrees\): .*sign/);expect(two[1]).toMatch(/^Independent inputs: /);
});
it('puts the numerical slips at the values those slips give (worked here from the stated lead and angles)',()=>{
 const L=12,values=(e:typeof asked[number],i:number)=>e.fields[i]!.slips.map(s=>s.answer);
 const near=(got:unknown[],want:number[])=>{expect(got).toHaveLength(want.length);want.forEach((w,k)=>expect(got[k]).toBeCloseTo(w,9));};
 near(values(practice[2]!,0),[9/L*360,-9/L,9/L,-(L/9)*360,L/9*360]);
 near(values(questions[6]!,0),[-L*240/360,240/360,L*240,L*240*Math.PI/180,L/(240/360)]);
});
it('prints worked example 3 with figures that reproduce, and gives every worked example at least three steps with a reason',()=>{
 const text=worked[2]!.steps!.map(s=>s.text).join(' ');
 const turns=/(\d+) ÷ 360 = ([\d.]+)/.exec(text)!,travel=/(\d+) × ([\d.]+) = ([\d.]+) mm/.exec(text)!;
 expect([turns[1],travel[1]]).toEqual(['135','12']);
 expect(Number(turns[2])).toBe(135/360);expect(Number(travel[2])).toBe(135/360);expect(Number(travel[3])).toBe(12*135/360);
 expect(worked[2]!.explanation).toContain('+4.5 mm');
 const restraints=/6 − (\d) = (\d)/.exec(worked[1]!.steps!.map(s=>s.text).join(' '))!;expect([restraints[1],restraints[2]]).toEqual(['2','4']);
 expect(worked[0]!.steps!.map(s=>s.text).join(' ')).toContain('1 + 1 + 1 + 1 = 4 links');
 for(const w of worked)expect(w.steps!.length).toBeGreaterThanOrEqual(3);
});
it('does not give the answer away in a question or in the drawing beside it',()=>{
 for(const e of asked)for(const f of e.fields){
  const words=typeof f.value==='string'?f.value.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>5&&!['slider','contact','number','motion'].includes(w)):[];
  for(const w of words)expect(e.prompt.toLowerCase(),f.label).not.toContain(w);
 }
 expect(practice[0]!.prompt).not.toMatch(/two|joint location/i);
 expect(questions[1]!.prompt).not.toMatch(/loop|motion|chain|structure/i);
 expect(activities[0]!.task).not.toMatch(/crank|connecting rod|slider|frame/i);
 expect(renderToStaticMarkup(Assembly({quiz:true}))).not.toMatch(/crank|connecting rod|frame|<text/i);
 expect(renderToStaticMarkup(Assembly())).toMatch(/Connecting rod<\/text>/); // the teaching drawing keeps its names
});
it('defines the kinematic chain where it is first named, and says a mechanism is a chain with one link fixed',()=>{
 expect(objectives[0]).toBe('Identify links, joints and kinematic chains (links connected by joints)');
 const first=concepts.findIndex(c=>/chain/i.test(c[1]));
 expect(concepts[first]![0]).toBe('Kinematic pairs and chains');
 expect(concepts[first]![1]).toContain('A kinematic chain is a set of links connected by such joints.');
 expect(concepts[first]![1]).toContain('Fix one link of a kinematic chain and it can work as a mechanism');
 expect(gists[concepts[first]![0]]).toContain('kinematic chain');
});
it('uses one pairing of names for closure everywhere: closed is form, unclosed is force',()=>{
 const closure=concepts.find(c=>c[0]==='Contact and closure')![1];
 expect(closure).toMatch(/Form closure[^.]*closed pair\./);expect(closure).toMatch(/Force closure[^.]*unclosed pair\./);expect(closure).toContain('In a rolling pair');
 const entry=(w:string)=>glossary.find(g=>g[0]===w)![1];
 expect(entry('Closed pair')).toContain('Form closure');expect(entry('Unclosed pair')).toContain('Force closure');
 expect(recall[2].answer).toMatch(/Form closure[^;]*\(a closed pair\); force closure[^;]*\(an unclosed pair\)/);
 expect(practice[3]!.explanation).toMatch(/lower, closed pair.*higher, unclosed pair/);expect(questions[5]!.explanation).toContain('force closure, an unclosed pair');
});
it('shows the bolted joint as no pair: zero freedoms and six restraints in the table, and one sentence in the Experiment',()=>{
 expect(renderToStaticMarkup(PairTable())).toContain('Fixed (not a pair)</th><td>Bolted or welded plates</td><td>0</td><td>6</td>');
 expect(instruction('F',null)).toBe('Press the button and try to move the upper plate.');
 expect(observation('F',pose(home('F')).f)).toBe('No motion is free here: the bolts hold the two plates together as one link.');
 expect(observation('R',1)).toBe('One motion is free here, turning about the pin.');
});
it('offers the cases of the two comparison checks as poses that meet the comparison rule',()=>{
 const cases=activities[1]!.cases!;
 expect(cases.map(c=>c.settings.joint)).toEqual(['R','P','C']);
 for(const c of cases)expect(matchesComparison(c.settings.joint,pose(c.settings)),c.label).toBe(true);
 const screw=pose(activities[3]!.cases![0]!.settings);
 expect(screw.pM[2]*1000).toBeCloseTo(12*135/360,9);expect(activities[3]!.answer).toBe('+4.5 mm');
});
