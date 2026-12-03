function geometry(L,f,i){
 const T=2*Math.PI,P=Math.PI,wrap=k=>((k-1)%4+4)%4+1;
 const sorted=[...L].sort((a,b)=>a-b),[s,p,q,l]=sorted,C=s+p+q-l,G=p+q-s-l;
 if(L.length!==4||L.some(v=>!Number.isInteger(v)||v<10||v>300)||!Number.isInteger(f)||f<1||f>4||![wrap(f+1),wrap(f-1)].includes(i))return {status:"invalid-input"};
 if(C<=0)return {status:"infeasible",classification:C===0?"Degenerate chain":"Cannot assemble",C,G:null};
 const e=i===wrap(f+1)?1:-1, ids=[f,i,wrap(f+2),wrap(f-e)], [g,a,b,c]=ids.map(k=>L[k-1]);
 const lo=Math.abs(b-c),hi=b+c,m=Math.abs(g-a),M=g+a;
 const F=x=>x===m?0:x===M?P:2*Math.asin(Math.sqrt((x*x-m*m)/(4*g*a)));
 const alpha=lo<=m?0:F(lo),beta=hi>=M?P:F(hi);
 const events=[];for(const [x,kind] of [[lo,lo===0?"coincident":"inner tangent"],[hi,"outer tangent"]])if(x>=m&&x<=M){const t=F(x);events.push({t,kind});if(t!==0&&t!==P)events.push({t:T-t,kind})}events.sort((a,b)=>a.t-b.t);
 const intervals=alpha===0&&beta===P?[[0,T]]:alpha===0?[[0,beta],[T-beta,T]]:beta===P?[[alpha,T-alpha]]:[[alpha,beta],[T-beta,T-alpha]];
 const classification=G===0?"Change point":G<0?"Non-Grashof": ["Double-crank","Crank-rocker","Double-rocker","Crank-rocker"][(L.indexOf(s)+1-f+4)%4];
 return {status:events.length?"event-limited":"valid",classification,C,G,g,a,b,c,ids,lo,hi,m,M,alpha,beta,events,intervals,full:alpha===0&&beta===P,uninterrupted:alpha===0&&beta===P&&!events.length};
}

function position(d,theta,branch=1,u=.5,v=0){
 const P=Math.PI,T=2*P;if(!d.intervals)return {status:d.status};if(!Number.isFinite(theta)||theta<0||theta>T||![1,-1].includes(branch))return {status:"invalid-input"};
 const t=theta===T?0:theta,r=t<=P?t:T-t,{g,a,b,c,lo,hi,m,M,alpha,beta}=d;
 if(t===0&&g===a&&b!==c)return {status:"infeasible"};
 const ev=d.events.find(e=>e.t===t);if(!ev&&!d.intervals.some(([x,y])=>t>=x&&t<=y))return {status:"infeasible"};
 if(ev?.kind==="coincident")return {status:"underdetermined"};
 if(!ev&&d.events.some(e=>Math.min(Math.abs(t-e.t),T-Math.abs(t-e.t))<=1e-10))return {status:"singular"};
 const dx=g-a+2*a*Math.sin(r/2)**2,dy=t===0||t===P?0:-(t<=P?1:-1)*a*Math.sin(r),dist=Math.hypot(g-a,2*Math.sqrt(g*a)*Math.sin(r/2));
 if(!ev&&dist<=1e-9)return {status:"singular"};
 const A=t===0?[a,0]:t===P?[-a,0]:[g-dx,-dy];let x,h;
 if(ev){x=ev.kind==="outer tangent"||b>=c?b:-b;h=0}
 else{
 const da=t<=P?t-alpha:(T-alpha)-t,db=t<=P?beta-t:t-(T-beta);
 const low=lo<=m?m*m-lo*lo+4*g*a*Math.sin(r/2)**2:4*g*a*Math.sin((r+alpha)/2)*Math.sin(da/2);
 const high=hi>=M?hi*hi-M*M+4*g*a*Math.sin((P-r)/2)**2:4*g*a*Math.sin((beta+r)/2)*Math.sin(db/2);
 if(!(low>0&&high>0))return {status:"nonconverged"};
 h=Math.sqrt(low*high)/(2*dist);x=((b-c)*(b+c)+dist*dist)/(2*dist);
 }
 const B=[A[0]+x*dx/dist-branch*h*dy/dist,A[1]+x*dy/dist+branch*h*dx/dist],AB=[B[0]-A[0],B[1]-A[1]],DB=[B[0]-g,B[1]];
 const mu=ev?(ev.kind==="outer tangent"?P:0):Math.atan2(Math.abs(AB[0]*DB[1]-AB[1]*DB[0]),AB[0]*DB[0]+AB[1]*DB[1]);
 const pt=[A[0]+u*AB[0]-v*AB[1],A[1]+u*AB[1]+v*AB[0]],res=Math.max(Math.abs(Math.hypot(...A)-a),Math.abs(Math.hypot(...AB)-b),Math.abs(Math.hypot(...DB)-c));
 if(![...A,...B,...pt,mu,res].every(Number.isFinite)||res>1e-9*Math.max(g,a,b,c))return {status:"nonconverged"};
 return {status:ev?"event-limited":"valid",A,B,P:pt,mu,res};
}

function advance(d,t,delta){
 const T=2*Math.PI;if(!d.intervals||!Number.isFinite(delta)||delta===0)return {t,stop:true};
 const dir=Math.sign(delta),start=t===T?0:t;
 const at=d.events.find(e=>e.t===start);
 if(at){const probe=((start+dir*1e-6)%T+T)%T;const other=((start-dir*1e-6)%T+T)%T;const good=x=>position(d,x).status==="valid";if(at.kind==="coincident"||!good(probe)||good(other))return {t,stop:true}}
 if(!at&&position(d,start).status!=="valid")return {t,stop:true};
 let next=null,dist=Infinity;
 for(const ev of d.events){let gap=((dir*(ev.t-start))%T+T)%T;if(gap===0)gap=T;if(gap<dist){dist=gap;next=ev}}
 if(next&&Math.abs(delta)>=dist)return {t:next.t,stop:true};
 const target=((start+delta)%T+T)%T,pose=position(d,target);
 if(pose.status==="singular")return {t,stop:false};if(pose.status!=="valid")return {t,stop:true};return {t:target,stop:false};
}
const presets=[["Crank-rocker",[55,25,60,40],1,2,60],["Double-crank",[55,25,60,40],2,3,90],["Alternative crank-rocker",[55,25,60,40],3,2,60],["Double-rocker",[55,25,60,40],4,1,90],["Non-Grashof",[70,30,50,40],1,2,90],["Change point",[50,20,40,30],1,2,90],["Parallelogram",[50,20,50,20],1,2,90],["Coincident centres",[60,60,40,40],1,2,45],["Right-triangle example",[50,20,50,40],1,2,0]];
function app(){
 const $=id=>document.getElementById(id),rad=Math.PI/180,T=2*Math.PI,wrap=k=>((k-1)%4+4)%4+1,fmt=x=>x.toFixed(2);
 let L,f,i,t,branch,u,v,active=0,d,trace=[],playing=false,dir=1,last=0,raf=0,rate=1,view="intro",sceneMap=null,curvePath="",draft=false,highlight="",plotMap=null,history=[],committed=null,guided=null,observed=null;
 const colors=["var(--ground)","var(--input)","var(--coupler)","var(--output)"], messages={"infeasible":"This angle or chain cannot assemble. Choose a reachable angle or change the lengths.","underdetermined":"Coincident circle centres: the input does not determine a unique pose.","singular":"Too close to a singular event. Jump to the exact event or move away.","nonconverged":"Numerical check failed.","invalid-input":"Check the input ranges.","event-limited":"Aligned pose: playback stops at this event."};
 function pause(){playing=false;cancelAnimationFrame(raf);$("play").textContent="Play"}
 function load(n){remember();pause();active=n;const p=presets[n];[L,f,i,t]=[[...p[1]],p[2],p[3],p[4]*rad];branch=1;u=.5;v=n===8?.25:0;dir=1;rate=1;$("rate").value="1";$("direction").textContent="CCW";sync();refresh()}
 function sync(){L.forEach((x,j)=>{$("l"+j).value=x;$("n"+j).value=x});$("ground").value=f;$("input").replaceChildren(...[wrap(f+1),wrap(f-1)].map(k=>new Option("Link "+k,k)));$("input").value=i;$("branch").value=branch;$("u").value=u;$("v").value=v;$("preset").value=active;}
 function refresh(){pause();draft=false;$("editNotice").hidden=true;$("scene").closest(".scene-panel").removeAttribute("data-editing");d=geometry(L,f,i);if(d.intervals&&!["valid","event-limited"].includes(position(d,t,branch,u,v).status)){const p=d.intervals.map(([a,b])=>(a+b)/2).find(x=>position(d,x,branch,u,v).status==="valid");if(p!==undefined)t=p}
 trace=[];if(d.intervals){const angles=[...new Set([...Array.from({length:361},(_,k)=>k===360?T:k*rad),...d.events.map(e=>e.t),...d.intervals.flatMap(x=>[(x[0]+x[1])/2])])].sort((a,b)=>a-b);trace=angles.map(a=>({a,p:position(d,a,branch,u,v)}))}
 fitScene();

 $("events").replaceChildren(...(d.events??[]).map(e=>{const b=document.createElement("button");b.textContent=fmt(e.t/rad)+"° · "+e.kind;b.onclick=()=>{pause();t=e.t;render()};return b}));
 $("range").textContent=d.intervals?d.intervals.map(([a,b])=>fmt(a/rad)+"°–"+fmt(b/rad)+"°").join("  /  "):"Not applicable";
 $("class").textContent=d.classification??"Invalid input";$("motion").textContent=d.intervals?(d.uninterrupted?"Full revolution":d.full?"Full coverage with events":"Limited arc"):"Not applicable";$("margins").textContent="Closure margin C = "+(d.C??"—")+" mm · Grashof margin G = "+(d.G??"—")+" mm";drawPlot();render();committed=snapshot();$("undo").disabled=!history.length;updateGuided();
 }
 function paths(map,point,token="--point"){let parts=[],current=[];for(const row of trace){if(row.p.status==="valid"){current.push(map(point(row)));}else{if(current.length>1)parts.push(current);current=[]}}if(current.length>1)parts.push(current);return parts.map(s=>'<polyline points="'+s.map(x=>x.join(",")).join(" ")+'" fill="none" stroke="var('+token+')" stroke-width="1.8" stroke-linejoin="round"/>').join("")}
 function render(){if(draft)return;const p=position(d,t,branch,u,v);$("angle").value=t/rad;$("angleN").value=(t/rad).toFixed(2);$("mu").textContent=p.mu===undefined?"Not defined":fmt(p.mu/rad)+"°";const msg=messages[p.status]??(d.uninterrupted?"The selected input can turn through a full revolution.":d.full?"The angle range covers a revolution, but aligned events interrupt playback.":"The selected input is restricted to the reachable angular range.");if($("msg").textContent!==msg)$("msg").textContent=msg;const ok=["valid","event-limited"].includes(p.status);$("play").disabled=!ok||!d.intervals;$("stepF").disabled=!ok;$("stepB").disabled=!ok;let html="";
 if(d.intervals&&sceneMap){const map=sceneMap;const line=(x,y,color,width=7,role="")=>'<line data-role="'+role+'" x1="'+x[0]+'" y1="'+x[1]+'" x2="'+y[0]+'" y2="'+y[1]+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';const joint=(x,name)=>'<circle cx="'+x[0]+'" cy="'+x[1]+'" r="5" fill="var(--surface)" stroke="var(--text)" stroke-width="2"/><text x="'+(x[0]+9)+'" y="'+(x[1]-9)+'">'+name+'</text>';const O=map([0,0]),D=map([d.g,0]);if($("curve").checked)html+='<g data-role="point">'+curvePath+'</g>';html+=line(O,D,colors[0],7,"ground");if(ok){const A=map(p.A),B=map(p.B),pt=map(p.P);html+=line(O,A,colors[1],7,"input")+line(A,B,colors[2],7,"coupler")+line(D,B,colors[3],7,"output")+joint(A,"A")+joint(B,"B")+'<circle data-role="point" cx="'+pt[0]+'" cy="'+pt[1]+'" r="4" fill="var(--point)"/><text x="'+(pt[0]+8)+'" y="'+(pt[1]+15)+'">P</text>'}html+=joint(O,"O")+joint(D,"D");$("roles").textContent="Frame L"+d.ids[0]+" · Input L"+d.ids[1]+" · Coupler L"+d.ids[2]+" · Output L"+d.ids[3];
 }else $("roles").textContent="No assembled mechanism";
 $("scene").innerHTML=html;applyHighlight();$("coords").textContent=ok?"A = ("+p.A.map(fmt).join(", ")+") mm; B = ("+p.B.map(fmt).join(", ")+") mm; P = ("+p.P.map(fmt).join(", ")+") mm":"Position unavailable.";
 updateGuided();if(plotMap){const x=plotMap([t,0])[0];$("cursor").setAttribute("x1",x);$("cursor").setAttribute("x2",x)}
 }
 function dimensions(el){const r=el.getBoundingClientRect();return [Math.max(1,r.width),Math.max(1,r.height)]}
 function fitScene(){const svg=$("scene"),[w,h]=dimensions(svg);if(w<10||h<10)return;svg.setAttribute("viewBox",`0 0 ${w} ${h}`);sceneMap=null;curvePath="";if(!d?.intervals)return;const all=[[0,0],[d.g,0],...trace.flatMap(x=>x.p.B?[x.p.A,x.p.B,x.p.P]:[])],xs=all.map(x=>x[0]),ys=all.map(x=>x[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),pad=Math.min(+$("fitMargin").value,w/4,h/4),sc=Math.min((w-2*pad)/Math.max(1,xmax-xmin),(h-2*pad)/Math.max(1,ymax-ymin)),cx=(xmin+xmax)/2,cy=(ymin+ymax)/2;sceneMap=([x,y])=>[w/2+(x-cx)*sc,h/2-(y-cy)*sc];curvePath=paths(sceneMap,r=>r.p.P)}
 function drawPlot(){const svg=$("chart"),[w,h]=dimensions(svg);if(w<10||h<10)return;svg.setAttribute("viewBox",`0 0 ${w} ${h}`);const left=44,right=w-20,top=10,bottom=h-26;plotMap=([x,y])=>[left+(right-left)*x/T,bottom-(bottom-top)*y/Math.PI];const marks=[0,90,180].map(n=>{const y=plotMap([0,n*rad])[1];return `<path d="M${left} ${y}H${right}" stroke="var(--plot-grid)"/><text x="${left-5}" y="${y+4}" text-anchor="end">${n}°</text>`}).join("")+[0,180,360].map(n=>{const x=plotMap([n*rad,0])[0];return `<text x="${x}" y="${h-7}" text-anchor="${n===0?'start':n===360?'end':'middle'}">${n}°</text>`}).join("");svg.innerHTML=`<g>${marks}<path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="var(--plot-axis)"/></g><g id="plotLine">${paths(plotMap,r=>[r.a,r.p.mu],"--plot-series")}</g><line id="cursor" x1="${plotMap([t,0])[0]}" x2="${plotMap([t,0])[0]}" y1="${top}" y2="${bottom}" stroke="var(--plot-cursor)" stroke-dasharray="4 4"/>`}
 function applyHighlight(){document.querySelectorAll("#scene [data-role]").forEach(el=>el.classList.toggle("dimmed",!!highlight&&el.dataset.role!==highlight))}
 function refit(){if(view!=="experiment")return;fitScene();drawPlot();if(sceneMap||!d?.intervals)render()}

 function tick(now){if(!playing)return;const dt=last?(now-last)/1000:0;last=now;if(dt>0){const a=advance(d,t,dir*30*rad*rate*dt);t=a.t;render();if(a.stop){pause();return}}raf=requestAnimationFrame(tick)}
 function go(v){pause();view=v;document.body.dataset.section=v;$("sectionSelect").value=v;for(const el of document.querySelectorAll("section[data-section]"))el.hidden=el.dataset.section!==v;for(const a of document.querySelectorAll("[data-go]")){if(a.tagName==="A"){if(a.dataset.go===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")}}const n=sectionIds.indexOf(v);$("sectionCount").textContent=(n+1)+"/"+sectionIds.length;$("prevSection").disabled=n===0;$("nextSection").disabled=n===sectionIds.length-1;window.scrollTo(0,0);saveVisit(v);requestAnimationFrame(()=>{refit();sizeFigures()})}
 const sectionIds=["intro","concepts","experiment","solve","assessment","summary"];function route(){const v=location.hash.slice(1);go(sectionIds.includes(v)?v:(!v&&sectionIds.includes(progress.last)?progress.last:"intro"))}
 $("sectionSelect").onchange=()=>{location.hash=$("sectionSelect").value};
 $("prevSection").onclick=()=>{const n=sectionIds.indexOf(view);if(n>0)location.hash=sectionIds[n-1]};$("nextSection").onclick=()=>{const n=sectionIds.indexOf(view);if(n<sectionIds.length-1)location.hash=sectionIds[n+1]};
 const mobile=matchMedia("(max-width:1199px)"),dialog=$("courseDialog"),menu=$("menu");function syncMenu(){menu.setAttribute("aria-expanded",String(mobile.matches?dialog.open:!document.body.classList.contains("sidebar-collapsed")));menu.setAttribute("aria-controls",mobile.matches?"courseDialog":"course")}
 menu.onclick=()=>{if(mobile.matches){dialog.showModal();$("closeCourse").focus()}else document.body.classList.toggle("sidebar-collapsed");syncMenu()};
 $("closeCourse").onclick=()=>dialog.close();$("drawerTopic").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{syncMenu();menu.focus()});mobile.addEventListener("change",()=>{if(dialog.open)dialog.close();syncMenu()});syncMenu();
 document.querySelector(".skip").onclick=e=>{e.preventDefault();$("main").focus()};const root=document.documentElement,theme=$("theme");function setTheme(v){root.dataset.theme=v;theme.setAttribute("aria-pressed",String(v==="dark"));theme.setAttribute("aria-label",v==="dark"?"Switch to light theme":"Switch to dark theme");try{localStorage.setItem("tomm-theme",v)}catch{}}let themePref;try{themePref=localStorage.getItem("tomm-theme")}catch{}setTheme(themePref==="dark"||themePref==="light"?themePref:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");theme.onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");
 $("expandScene").onclick=()=>{const p=$("scene").closest(".scene-panel"),expanded=p.classList.toggle("expanded");$("expandScene").setAttribute("aria-pressed",String(expanded));$("expandScene").textContent=expanded?"Reduce":"Expand"};
 $("expandPlot").onclick=()=>{const p=$("chart").closest(".plot-panel"),expanded=p.classList.toggle("expanded");$("expandPlot").setAttribute("aria-pressed",String(expanded));$("expandPlot").textContent=expanded?"Reduce plot":"Enlarge plot"};
 function editing(){pause();draft=true;$("recordObservation").disabled=true;$("editNotice").hidden=false;$("scene").closest(".scene-panel").setAttribute("data-editing","true");$("msg").textContent="Editing: displayed values belong to the previous committed case.";$("play").disabled=true;$("stepF").disabled=true;$("stepB").disabled=true}
 function restore(){draft=false;$("editNotice").hidden=true;$("scene").closest(".scene-panel").removeAttribute("data-editing");render()}

 document.querySelectorAll("button[data-go]").forEach(b=>b.onclick=()=>{location.hash=b.dataset.go});window.addEventListener("hashchange",route);document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
 $("preset").replaceChildren(...presets.map((p,n)=>new Option(p[0],n)));$("preset").onchange=()=>load(+$("preset").value);$("reset").onclick=()=>load(active);
 for(let j=0;j<4;j++){const slide=$("l"+j),num=$("n"+j);slide.oninput=()=>{editing();num.value=slide.value};slide.onchange=()=>{remember();L[j]=+slide.value;refresh()};num.oninput=()=>editing();num.onchange=()=>{if(!num.checkValidity()||num.value===""){num.reportValidity();num.value=L[j];restore();return}remember();L[j]=+num.value;slide.value=num.value;refresh()}}
 $("ground").onchange=()=>{remember();f=+$("ground").value;if(![wrap(f+1),wrap(f-1)].includes(i))i=[wrap(f+1),wrap(f-1)].sort((a,b)=>L[a-1]-L[b-1])[0];sync();refresh()};
 $("input").onchange=()=>{remember();i=+$("input").value;refresh()};$("branch").onchange=()=>{remember();branch=+$("branch").value;refresh()};for(const k of ["u","v"]){$(k).oninput=()=>editing();$(k).onchange=()=>{if(!$(k).checkValidity()||$(k).value===""){$(k).reportValidity();$(k).value=k==="u"?u:v;restore();return}remember();if(k==="u")u=+$(k).value;else v=+$(k).value;refresh()}}
 $("angle").oninput=()=>{pause();t=+$("angle").value*rad;restore()};$("angleN").oninput=()=>editing();$("angleN").onchange=()=>{if(!$("angleN").checkValidity()||$("angleN").value===""){$("angleN").reportValidity();$("angleN").value=(t/rad).toFixed(2);restore();return}pause();t=+$("angleN").value*rad;restore()};
 $("play").onclick=()=>{if(playing){pause();return}const a=advance(d,t,dir*1e-4);if(a.stop){$("msg").textContent="Choose a reachable angle or reverse away from a boundary.";return}playing=true;last=0;$("play").textContent="Pause";raf=requestAnimationFrame(tick)};
 $("reverse").onclick=()=>{dir*=-1;$("direction").textContent=dir===1?"CCW":"CW";pause()};$("rate").onchange=()=>{rate=+$("rate").value};for(const [id,sign] of [["stepF",1],["stepB",-1]])$(id).onclick=()=>{pause();t=advance(d,t,sign*rad).t;render()};$("curve").onchange=render;
 $("openP001").onclick=()=>{load(0);location.hash="experiment"};$("openP005").onclick=()=>{load(4);location.hash="experiment"};
 $("openExample").onclick=()=>{load(8);location.hash="experiment"};$("openDefault").onclick=()=>{load(0);location.hash="experiment"};
 const steps=["Check closure: 60 < 55 + 25 + 40 = 120 mm.","Sort only for Grashof: s + l = 85 mm; p + q = 95 mm. Strict Grashof.","Fix Link 2 (shortest): double-crank. Fix Link 1 or 3: crank-rocker. Fix Link 4: double-rocker."];
 let step=0;$("nextStep").onclick=()=>{if(step<steps.length){const li=document.createElement("li");li.textContent=steps[step++];$("solution").append(li)}$("nextStep").disabled=step===steps.length};
 function numeric(id,target,tol){const el=$(id);return el.value!==""&&Number.isFinite(el.valueAsNumber)&&Math.abs(el.valueAsNumber-target)<=tol}
 $("checkPractice").onclick=()=>{const ok=numeric("p2c",45,0)&&numeric("p2g",5,0)&&$("practice").value==="double-rocker";$("practiceFeedback").textContent=ok?"Correct. C = 45 mm, G = 5 mm; Link 4 is opposite the shortest.":"Check C first, then compare 20 + 60 with 40 + 45. Locate the shortest in the original cyclic order."};
 $("checkP4").onclick=()=>{const y=Math.sqrt(2100),mu=Math.acos(.68)/rad,ok=numeric("p4bx",40,.1)&&numeric("p4by",y,.1)&&numeric("p4mu",mu,.2)&&numeric("p4px",30,.1)&&numeric("p4py",y/2,.1);$("p4feedback").textContent=ok?"Correct. B and P satisfy the given triangle; μ is the angle at B.":"Check the positive branch, the perpendicular bisector and the included angle at B. Use 0.1 mm and 0.2° rounding tolerances."};
 $("checkP6").onclick=()=>{const ok=numeric("p6angle",Math.acos(-1/64)/rad,.2)&&$("p6full").value==="no";$("p6feedback").textContent=ok?"Correct. The positive limit is about 90.90°, and the input cannot rotate fully.":"Compare the maximum AD with b+c, then solve the limiting triangle. Round to within 0.2°."};
 $("retryQuiz").onclick=()=>{document.querySelectorAll('.assessment-grid input[type=radio]').forEach(e=>e.checked=false);$("quizFeedback").replaceChildren()};
 document.querySelector(".assessment-grid").onchange=()=>$("quizFeedback").replaceChildren();
 $("checkQuiz").onclick=()=>{const answers=["AB","closure","no","same"],reasons=["AB joins the two moving pivots.","Check polygon closure before Grashof.","Choosing a rocker as input does not allow full rotation.","Moving P does not change the transmission angle."],result=answers.map((v,j)=>{const choice=document.querySelector('input[name="q'+j+'"]:checked');return {j,correct:choice?.value===v,answered:!!choice}});$("quizFeedback").replaceChildren();const title=document.createElement("strong");title.textContent=result.filter(x=>x.correct).length+" of 4 correct in this concept check";$("quizFeedback").append(title);for(const x of result){const p=document.createElement("p");p.textContent="Question "+(x.j+1)+": "+(!x.answered?"Not answered.":x.correct?"Correct. "+reasons[x.j]:"Try again. "+reasons[x.j]);$("quizFeedback").append(p)};for(const x of result)if(x.answered)progress.objectives[x.j]=x.correct?"correct":"attempted";showObjectives();saveProgress()};
 const progressKey="tomm-preview-M03-v1";
 let storageOK=true,progress={last:"intro",visited:[],objectives:{}};try{const p=JSON.parse(localStorage.getItem(progressKey)||"null");if(p&&typeof p==="object"){progress.last=sectionIds.includes(p.last)?p.last:"intro";progress.visited=Array.isArray(p.visited)?p.visited.filter(x=>sectionIds.includes(x)):[];for(let n=0;n<4;n++)if(["correct","attempted"].includes(p.objectives?.[n]))progress.objectives[n]=p.objectives[n]}}catch{storageOK=false}
 function saveProgress(){try{localStorage.setItem(progressKey,JSON.stringify(progress))}catch{storageOK=false}$("progressNotice").textContent=storageOK?"Saved locally in this browser.":"Storage unavailable; progress lasts for this session.";$("storageNotice").hidden=storageOK;$("storageNotice").textContent="Local progress storage unavailable."}
 function saveVisit(v){progress.last=v;if(!progress.visited.includes(v))progress.visited.push(v);for(const a of document.querySelectorAll("nav a[data-go]")){a.classList.toggle("visited",progress.visited.includes(a.dataset.go));a.title=progress.visited.includes(a.dataset.go)?"Visited (not completion)":"Not visited"}for(const opt of $("sectionSelect").options){const label=opt.textContent.replace(/^✓ /,"");opt.textContent=(progress.visited.includes(opt.value)?"✓ ":"")+label}saveProgress()}
 function showObjectives(){const labels=["Identify mechanism links","Check closure and classification","Interpret input motion limits","Interpret the coupler point and angle"];$("objectiveResults").replaceChildren(...labels.map((label,n)=>{const p=document.createElement("p");p.textContent=`LO${n+1} · ${label}: ${progress.objectives[n]==="correct"?"Concept check correct":progress.objectives[n]==="attempted"?"Attempted — revisit":"Not yet checked"}`;return p}))}
 function snapshot(){return {L:[...L],f,i,t,branch,u,v,active,dir,rate}}
 function remember(){if(!committed)return;const previous={...committed,t,dir,rate};if(history.length===0||JSON.stringify(history.at(-1))!==JSON.stringify(previous))history.push(previous);if(history.length>30)history.shift()}
 $("undo").onclick=()=>{const p=history.pop();if(!p)return;pause();({L,f,i,t,branch,u,v,active,dir,rate}=p);L=[...L];$("rate").value=rate;$("direction").textContent=dir===1?"CCW":"CW";sync();refresh()};
 $("help").onclick=()=>{pause();$("helpDialog").showModal()};$("closeHelp").onclick=()=>$("helpDialog").close();$("helpDialog").addEventListener("close",()=>$("help").focus());
 $("fitScene").onclick=()=>{pause();refit()};$("fitMargin").onchange=refit;document.querySelectorAll("[data-highlight]").forEach(b=>b.onclick=()=>{highlight=highlight===b.dataset.highlight?"":b.dataset.highlight;document.querySelectorAll("[data-highlight]").forEach(k=>k.setAttribute("aria-pressed",String(k.dataset.highlight===highlight)));applyHighlight()});
 function sizeFigures(){document.querySelectorAll("svg:not(#scene):not(#chart):not(.ui-icon)").forEach(el=>{const m=el.getScreenCTM();if(!m||!el.getBoundingClientRect().width)return;const scale=Math.hypot(m.a,m.b);if(scale>0)el.querySelectorAll("text").forEach(txt=>txt.setAttribute("style",`font-size:${Math.max(14,12/scale)}px`))})}
 const resize=new ResizeObserver(()=>{refit();sizeFigures()});resize.observe($("scene"));resize.observe($("chart"));resize.observe($("main"));
 $("guidedOpen").onclick=()=>{const el=$("guidedTask");el.hidden=!el.hidden;$("guidedOpen").setAttribute("aria-expanded",String(!el.hidden))};
 function updateGuided(){if(!guided)return;const valid=!draft&&f===guided.target&&L.every((x,j)=>x===guided.lengths[j])&&position(d,t,branch,u,v).status==="valid";$("recordObservation").disabled=!valid||!!observed}
 $("recordPrediction").onclick=()=>{if(draft||!d.intervals||!$("prediction").value||+$("targetFrame").value===f){$("guidedFeedback").textContent="Choose a different fixed link and a prediction from a committed feasible case.";return}guided={lengths:[...L],target:+$("targetFrame").value,prediction:$("prediction").value};observed=null;$("checkExplanation").disabled=true;$("guidedFeedback").textContent="Prediction recorded. Change the fixed link to Link "+guided.target+" without changing lengths.";updateGuided()};
 $("recordObservation").onclick=()=>{updateGuided();if($("recordObservation").disabled)return;observed={case:snapshot(),classification:d.classification};$("guidedFeedback").textContent="Prediction: "+guided.prediction+". Observed: "+observed.classification+". Now explain why.";$("checkExplanation").disabled=false;updateGuided()};
 $("checkExplanation").onclick=()=>{if(!observed)return;$("guidedFeedback").textContent="Prediction: "+guided.prediction+"; observed: "+observed.classification+". "+($("explanation").value==="roles"?"Correct: the frame changes roles, not lengths.":"Try again: the four link lengths are unchanged.")};
 $("clearProgress").onclick=()=>{if(!confirm("Clear local visited and concept-check records?"))return;progress={last:view,visited:[],objectives:{}};saveVisit(view);showObjectives()};
 load(0);showObjectives();route();
}
app();
