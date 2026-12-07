// Offline regeneration from exact source files: node inventory.mjs K01 /path/to/SSOT.md COMMIT BLOB PATH
import {readFileSync} from 'node:fs';
const build=function build(id,source,body){
 const rows=[],seen=new Set(),lineAudit=[],L=body.split("\n");let section="",sub="",item="",table=null;
 const hash=s=>{let h=2166136261;for(let c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,"0")};
 const slug=s=>s.trim().normalize("NFKD").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"").toLowerCase().slice(0,84)||"claim";
 function emit(key,kind,claim,ln,extra={}){let full=id+"."+key;if(seen.has(full)){full+="."+hash(claim);if(seen.has(full)){let row=rows.find(x=>x[0]===full);if(row&&!row[3].includes(ln))row[3].push(ln);return full}}seen.add(full);rows.push([full,kind,claim,[ln],extra]);return full}
 function splitTop(s,sep){let parts=[],st=0,level=0;for(let i=0;i<s.length;i++){let c=s[i];if("([{".includes(c))level++;if(")]}".includes(c))level=Math.max(0,level-1);if(level===0&&c===sep){parts.push(s.slice(st,i).trim());st=i+1}}parts.push(s.slice(st).trim());return parts}
 const tableCells=s=>s.slice(1,s.endsWith("|")?-1:undefined).split(/(?<!\\)\|/).map(x=>x.trim());
 const caseId=s=>{let m=s.match(/^(?:K0[1-7]-)?(F(?:\d{2,3}[a-z+−-]*|-[A-Z0-9]+(?:-[A-Z0-9]+)*)|[SV]\d{2}|I[+−])(?=\s|\/|:|$)/);return m?m[1]:null};
 function rawField(key,field,value,ln,unit){if(value!==undefined&&value!=="")emit(key+"."+field,"named-fixture-field",value,ln,{unit:unit??null});}
 function tuple(key,field,value,ln,unit){let m=value?.trim().match(/^\(\s*([^,()]+),\s*([^,()]+)\s*\)$/);if(m){rawField(key,field+".x",m[1],ln,unit);rawField(key,field+".y",m[2],ln,unit)}else rawField(key,field,value,ln,unit)}
 function groups(key,value,fields,ln,sep=";"){let p=splitTop(value??"",sep);for(let i=0;i<fields.length;i++){let [f,u,v]=fields[i];if(i<p.length&&p[i]){v?tuple(key,f,p[i],ln,u):rawField(key,f,p[i],ln,u)}else emit(key+"."+f,"unresolved-field","Resolve inherited/shorthand value; no numeric expectation assigned",ln,{unit:u})}if(p.length>fields.length)emit(key+".extra","unresolved-field",p.slice(fields.length).join(sep),ln,{})}
 function expand(key,h,c,ln){
 let H=h.join("|");
 if(id==="K01"&&h[0]==="Fixture"){groups(key,c[2],[["vA","m/s",1],["vB","m/s",1],["vP","m/s",1],["omega34","rad/s"],["chi","1"],["status",null]],ln);let p=splitTop(c[2],";");if(p[3]){let q=splitTop(p[3],",");if(q.length===2){rawField(key,"omega3",q[0],ln,"rad/s");rawField(key,"omega4",q[1],ln,"rad/s")}}}
 if(id==="K02"&&H.includes("Mathematical reference p"))groups(key,c[2],[["p","m"],["U","m/s"],["Omega","rad/s"]],ln,"/");
 if(id==="K02"&&h[0]==="F"){tuple(key,"vA",c[1],ln,"m/s");tuple(key,"vP",c[2],ln,"m/s");groups(key,c[3],[["cO","m/s"],["cA","m/s"],["cB","m/s"]],ln,",");groups(key,c[4],[["minimum-t","1"],["minimum-speed","m/s"]],ln,"/");}
 if(id==="K03"&&H.includes("A; B; D")){groups(key,c[2],[["A","m",1],["B","m",1],["D","m",1]],ln);groups(key,c[3],[["vA","m/s",1],["vB","m/s",1],["vD","m/s",1]],ln);let p=splitTop(c[4],";");if(p[0])groups(key,p[0],[["omegaAB","rad/s"],["omegaCB","rad/s"],["omegaBD","rad/s"]],ln,",");if(p[1])groups(key,p[1],[["etaB","1"],["etaD","1"]],ln,",");if(p[2])rawField(key,"status",p[2],ln,null)}
 if(id==="K05"&&H.includes("θ / branch")){groups(key,c[2],[["A","m",1],["B","m",1]],ln);let p=splitTop(c[3],";");if(p[0])groups(key,p[0],[["omega3","rad/s"],["omega4","rad/s"]],ln,",");if(p[1])groups(key,p[1],[["alpha3","rad/s²"],["alpha4","rad/s²"]],ln,",");groups(key,c[4],[["aA","m/s²",1],["aB","m/s²",1],["aP","m/s²",1]],ln);groups(key,c[5],[["s","1"],["kappa-and-status",null]],ln,",")}
 if(id==="K05"&&H.includes("vA; vB; vP")){groups(key,c[1],[["vA","m/s",1],["vB","m/s",1],["vP","m/s",1]],ln);tuple(key,"P",c[2],ln,"m")}
 if(id==="K06"&&H.includes("V_Bx; W")){groups(key,c[2],[["V_Bx","m/s"],["W","rad/s"]],ln);groups(key,c[3],[["a_A","m/s²",1],["H","rad/s²"],["a_Bx","m/s²"],["a_P","m/s²",1]],ln)}
 if(id==="K06"&&H.includes("p,h (m)")){groups(key,c[1],[["p","m"],["h","m"]],ln,",");groups(key,c[2],[["N","m/s²",1],["T","m/s²",1]],ln)}
 }
 let counts={};
 for(let i=0;i<L.length;i++){let trim=L[i].trim(),ln=i+1;if(!trim){lineAudit.push([ln,"BLANK"]);continue}
 if(/^#{1,3} /.test(trim)){if(/^## /.test(trim)){section=trim.slice(3);sub="";item=""}else if(/^### /.test(trim)){sub=trim.slice(4);item=""}table=null;lineAudit.push([ln,"HEADING_CONTEXT"]);continue}
 if(trim.startsWith("|")&&i+1<L.length&&/^\|\s*:?-{2,}/.test(L[i+1])){table={header:tableCells(trim),name:hash(trim)};lineAudit.push([ln,"TABLE_HEADER"]);continue}
 if(/^\|\s*:?-{2,}/.test(trim)){lineAudit.push([ln,"TABLE_SEPARATOR"]);continue}
 if(trim.startsWith("|")&&table){let c=tableCells(trim),h=table.header,first=c[0]??"",ci=caseId(first);if(id==="K02"&&h[0]==="F")ci="F"+first.split(" ")[0];let im=first.match(/(?:K0[1-7]-)?([AP]\d{3})\b/);let kind=ci?"fixture":im?(im[1].startsWith("P")?"assessment-or-practice":"learning-activity"):/^LO|^Objective/.test(h[0])?"objective-trace":/Gate/.test(h[0])?"approval-gate":/Key|parameter|control/.test(h[0])?"input-contract":/Output|Quantity/.test(h[0])?"output-contract":/Condition|Dispatch|State/.test(h[0])?"classification":"table-obligation";let key=(ci?"fixture."+ci:im?"item."+im[1]:"table."+slug(first))+"."+table.name;
 if(id==="K07"&&h[0]==="Quantity (SI)"&&h[1]==="F-C"){let names=first.split(/,\s*|;\s*/);for(let j=1;j<c.length;j++){let k="fixture."+h[j]+"."+slug(first),m=c[j].split(";");if(names.length===2&&m.length===2){tuple(k,slug(names[0]),m[0],ln,null);tuple(k,slug(names[1]),m[1],ln,null)}else tuple(k,"value",c[j],ln,null)}}
 for(let j=0;j<c.length;j++)emit(key+"."+slug(h[j]??"extra-"+j),kind,c[j],ln,{column:h[j]??null,rowKey:first});expand(key,h,c,ln);lineAudit.push([ln,"TABLE_ROW"]);continue}
 table=null;let m=trim.match(/^(?:[-*]\s+|\*\*)?(?:Guided activity )?(?:K0[1-7]-)?([AP]\d{3})(?=\b)/);if(m)item=m[1];let prefix=item?"item."+item:"section."+slug(sub||section);let type=section.startsWith("2.")?"scientific-contract":section.startsWith("3.")?(item?.startsWith("P")?"assessment-or-practice":item?.startsWith("A")?"learning-activity":"pedagogical-claim"):section.startsWith("4.")?"gui-graphical-evidence":section.startsWith("5.")?"fixture-or-verification":section.startsWith("6.")?"approval-gate":"scope-or-source";
 let parts=[];for(let p of splitTop(trim,";"))parts.push(...p.split(/(?<=[.!?])\s+(?=[A-ZΑ-Ω“‘])/u).map(x=>x.trim()).filter(Boolean));if(!parts.length)parts=[trim];for(let p of parts){let kind=type;if(/(?:^|\s)[A-Za-zα-ωΑ-Ω_][\wα-ωΑ-Ω_.]*(?:\([^)]*\))?\s*(?:=|≤|≥|≈)/u.test(p)&&section.startsWith("2."))kind="formula-or-predicate";emit(prefix+"."+hash(p),kind,p,ln,{})}lineAudit.push([ln,"CLAUSE_CANDIDATES"]);
 }
 for(let r of rows)counts[r[1]]=(counts[r[1]]??0)+1;
 return {schema:"tomm-r3c-semantic-candidate-v1",topic:id,source,semanticStatus:"PARTIAL_STRUCTURED_INVENTORY; ATOMIC_PROSE_AND_SHORTHAND_RECONCILIATION_REQUIRED",rowSchema:["stable-id","kind","verbatim-claim-or-field","source-lines","metadata"],statusDefaults:{referenceMath:"NOT_EXECUTED",nativeQualification:"NOT_EXECUTED_OR_BLOCKED",specificationCompleteness:"REVIEW_REQUIRED",facultyApproval:"PENDING",sourceRights:"PENDING_OR_NOT_APPLICABLE_REVIEW_REQUIRED"},idPolicy:"Named topic/entity/field and table signature; prose content hash independent of line position, changed wording requires explicit ID migration. Grouped raw claims and inherited fields remain unverified.",counts,rows,lineAudit};
};
const [id,file,commit,blob,path]=process.argv.slice(2);
console.log(JSON.stringify(build(id,{commit,blob,path},readFileSync(file,'utf8'))));
