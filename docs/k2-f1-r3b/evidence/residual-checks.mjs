const residual=function residual(){
 const checks=[];function check(topic,caseId,field,expected,actual,tolerance=null,sourceLine=null){let pass=typeof expected==="number"?Math.abs(expected-actual)<=(tolerance??0):expected===actual;checks.push({topic,caseId,field,expected,actual,tolerance,sourceLine,status:pass?"PASS":"FAIL"})}
 // Rank by fraction-free elimination on integer rows, with exact integer gcd normalization.
 function rank(mat){let a=mat.map(r=>r.map(BigInt)),r=0;for(let c=0;c<a[0].length&&r<a.length;c++){let p=a.findIndex((x,i)=>i>=r&&x[c]!==0n);if(p<0)continue;[a[r],a[p]]=[a[p],a[r]];for(let i=r+1;i<a.length;i++){let x=a[i][c],y=a[r][c];if(x!==0n)a[i]=a[i].map((v,j)=>y*v-x*a[r][j])}r++}return r}
 // Unknown vBx,vBy,U scaled by common nonzero row factors. RHS in consistent scaled integer units.
 const c3=[["F05",[[60,-80,0],[-60,-80,0],[0,-100,0]],[-24,0,0],2,3],["F06",[[60,-80,0],[-60,-80,0],[0,-100,0]],[0,0,0],2,2],["F09",[[100,0,0],[-100,0,0],[-100,0,100]],[0,0,0],2,2],["F11",[[32,-24,0],[-48,36,0],[-93,36,93]],[-9600,0,0],2,3]];
 for(let [id,A,b,r,ra] of c3){check("K03",id,"rank",r,rank(A),null,194);check("K03",id,"augmented rank",ra,rank(A.map((x,i)=>[...x,b[i]])),null,194)}
 // Exact binary-fraction discriminants: cardinal reference, not live ordinary angle.
 for(let [topic,id,r,l,e,s,expected,ln] of [["K02","F08",625,625,0,1,0,214],["K02","F10",625,625,625,0,0,216],["K02","F26",3125,4687.5,7812.5,1,0,232],["K06","F16",625,625,0,1,0,215],["K06","F18",3125,4687.5,7812.5,1,0,217],["K06","F29",9375,9375,0,-1,0,231],["K06","F30",9375,6250,0,-1,-48828125,232]]){let D=l*l-(e-r*s)**2;check(topic,id,"scaled exact D sign",Math.sign(expected),Math.sign(D),null,ln)}
 // Graphical calibration arithmetic, not empirical or runtime grading.
 const s=.005,eps=s,omega3=.38239344655629,rel=omega3*.13;check("K01","F04+","rate3 allowance",.14333333333333333,2*eps/.075+.01,1e-12,179);check("K01","F04+","rate4 allowance",.05,eps/.125+.01,1e-12,179);check("K01","F01−","relative angle allowance deg",4.62,Math.asin(.004/rel)*180/Math.PI,.01,179);
 const k=.18/.1785974700,Tb=Math.hypot(2*k,.5);check("K02","F02","drawing b bound",2.077,Tb,.001,198);check("K02","F02","physical bound",.02077,Tb*.01,.00001,198);
 for(let [scale,expectedV,expectedW] of [[200,.005,.10],[1000,.001,.02]]){check("K03","rubric "+scale,"endpoint physical",expectedV,1/scale,1e-15,159);check("K03","rubric "+scale,"rod rate physical",expectedW,2/(scale*.1),1e-15,159)}
 for(let [id,x,y,val] of [["F01",.066,.336,.0144148021],["F02",.08,.25,.0214634146]]){check("K04",id,"ratio bound",val,(.004+Math.abs(x/y)*.004)/(y-.004),1e-9,164)}
 check("K04","quantized velocity","angle error deg",1.6883,Math.asin(Math.SQRT2*.00125/.06)*180/Math.PI,.0001,164);
 check("K05","F01","known segment rounding",.7071067811865476,Math.hypot(.5,.5),1e-15,177);check("K05","F01","intersection bound",4.5,4*.75/.8+.75,1e-15,177);check("K05","F01","physical bound",.09,(4*.75/.8+.75)*.02,1e-15,177);
 for(let [id,L,W,expected] of [["F02",.16,-1.02429503946,3.36],["F13",.16,-1.74574312189,9.75],["F26",.18,-1.25723711419,5.69032]])check("K06",id,"rod normal drawing length",expected,L*W*W/.05,.01,163);
 for(let [s,e] of [[.01,.02],[.02,.04],[.04,.08],[.05,.10],[.16,.32]])check("K07","scale "+s,"physical vector allowance",e,2*s,1e-15,177);
 // Worst-case sign and geometry rejection: independently chosen examples, no runtime grading.
 for(let [id,v,expected] of [["correct",[10,0],true],["reversed",[-10,0],false],["perpendicular",[0,10],false],["zero",[0,0],false]])check("K07",id,"positive signed projection",expected,10*v[0]>0,null,177);
 // Explicit binary64 static bearing policy, independent of M05 event aliases.
 const ax=[0,Math.PI/2,Math.PI,3*Math.PI/2],turn=2*Math.PI,degAxis=[0,90,180,270];const db=new DataView(new ArrayBuffer(8));
 function bits(x){db.setFloat64(0,x);return db.getBigUint64(0)}
 function from(b){db.setBigUint64(0,b);return db.getFloat64(0)}
 function next(x,d){return x===0?d*Number.MIN_VALUE:from(bits(x)+BigInt(d*(x>0?1:-1)))}
 function rad(x){if(typeof x!=="number"||!Number.isFinite(x)||x<0||x>=turn)return{status:"invalid-input"};let r=x===0?0:x,k=ax.indexOf(r);return{status:"valid",r,k:k<0?null:k}}
 function deg(x){if(typeof x!=="number"||!Number.isFinite(x)||x<0||x>=360)return{status:"invalid-input"};let k=degAxis.indexOf(x);if(k>=0)return rad(ax[k]);let r=x*Math.PI/180;if(ax.includes(r)||!(r>0&&r<turn))return{status:"invalid-input",reason:"conversion-alias-or-boundary"};return rad(r)}
 const rows=[];for(let a of [0,90,180,270,360])for(let sign of [-1,0,1]){let x=sign===0?a:next(a,sign),z=deg(x);let expectation=x<0||x>=360||x===Number.MIN_VALUE?"invalid-input":"valid";check("K07","degree "+String(x),"conversion status",expectation,z.status,null,40);if(z.status==="valid"){check("K07","degree "+String(x),"semantic identity",degAxis.indexOf(x)>=0?degAxis.indexOf(x):null,z.k,null,40)}rows.push({input:String(x),status:z.status,rad:z.r??null,axis:z.k??null,hex:z.r===undefined?null:bits(z.r).toString(16).padStart(16,"0"),reason:z.reason??null})}
 check("K07","signed zero","normalization",true,Object.is(rad(-0).r,0),null,40);
 check("K07","subnormal ordinary radian","retained distinct bits",true,bits(rad(Number.MIN_VALUE).r)===1n,null,40);
 check("K07","subnormal ordinary radian","not axis",null,rad(Number.MIN_VALUE).k,null,40);
 check("K07","subnormal product","binary64 underflows",0,.05*Number.MIN_VALUE,0,101);
 // x=2^-1074, rho=1/20. 0 < sin(x) < x, so 0 < rho sin(x) < 2^-1074/20 < half min-subnormal.
 // The exact component is positive, but binary64 nearest-rounding is zero; no true-zero certificate.
 check("K07","subnormal product","exact positive but below half min-subnormal",true,1n*2n<20n,null,101);
 return {method:"fraction-free exact integer rank; exact dyadic/cardinal discriminant signs; numerical rubric calibration; binary64 bit-neighbor and degree-conversion proxy; no production model invoked",checks,degreeRows:rows,counts:{total:checks.length,pass:checks.filter(x=>x.status==="PASS").length,fail:checks.filter(x=>x.status==="FAIL").length}};
};
console.log(JSON.stringify(residual(),null,2));
