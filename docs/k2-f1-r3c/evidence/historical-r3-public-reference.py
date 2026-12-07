import mpmath as m, json
from collections import Counter
from fractions import Fraction as F
m.mp.dps=90
D=m.mpf; V=lambda x,y:m.matrix([x,y]); J=lambda x:V(-x[1],x[0]); cross=lambda a,b:a[0]*b[1]-a[1]*b[0]; N=lambda x:m.sqrt(m.fdot(x,x))
rows=[]
def check(topic,case,key,actual,expected):
    # Published rounded text only; not an S4 or native acceptance tolerance.
    a=D(actual); e=D(str(expected)); tol=D('2e-9')+D('1e-10')*abs(e)
    rows.append(dict(topic=topic,case=case,quantity=key,actual=m.nstr(a,35),expected=str(expected),absError=m.nstr(abs(a-e),12),tolerance=m.nstr(tol,12),passed=bool(abs(a-e)<=tol)))
def checks(t,c,actual,expected,keys=None):
    for i,(a,e) in enumerate(zip(actual,expected,strict=True)):check(t,c,keys[i] if keys else str(i),a,e)
def pose(g,r,b,c,q,branch):
    A=r*V(m.cos(q),m.sin(q)); C=V(g,0); d=C-A; z=N(d); e=d/z; x=(b*b-c*c+z*z)/(2*z); B=A+x*e+branch*m.sqrt(b*b-x*x)*J(e);return A,B,C
def four(g,r,b,c,deg,s,w,alpha=0,u='.4',v='.2'):
    g,r,b,c=map(lambda x:D(str(x)),[g,r,b,c]); q=m.pi*D(str(deg))/180; w,alpha,u,v=map(lambda x:D(str(x)),[w,alpha,u,v]); A,B,C=pose(g,r,b,c,q,s); P=A+u*(B-A)+v*J(B-A)
    def traj(t):
        A,B,C=pose(g,r,b,c,q+w*t+alpha*t*t/2,s);return A,B,A+u*(B-A)+v*J(B-A)
    vel=[V(*[m.diff(lambda t:traj(t)[i][j],0) for j in range(2)]) for i in range(3)]
    acc=[V(*[m.diff(lambda t:traj(t)[i][j],0,2) for j in range(2)]) for i in range(3)]
    va,vb,vp=vel; aa,ab,ap=acc; R=B-A; S=B-C; w3=cross(R,vb-va)/b**2;w4=cross(S,vb)/c**2;al3=cross(R,ab-aa)/b**2;al4=cross(S,ab)/c**2;sine=abs(cross(R,S))/(b*c);kap=(1+abs(m.fdot(R,S)/(b*c)))/sine
    return dict(A=A,B=B,P=P,va=va,vb=vb,vp=vp,aa=aa,ab=ab,ap=ap,w3=w3,w4=w4,al3=al3,al4=al4,chi=sine,kap=kap)
# Direct transcription of selected published tables (ideal mathematical reference angles, not represented owner coordinates).
k01=[('F01+',(.16,.05,.13,.09,60,1,4),[-.17320508075689,.1,-.12843595090443,-.019192675275984,-.13145889376071,.061276755860098,-.97940837192943,1.4429116768815,.97782970097029]),('F01-',(.16,.05,.13,.09,60,-1,4),[-.17320508075689,.1,-.13191828164637,.12768751451264,-.16222786401521,.11933236562716,.38239344655629,-2.0399266022546,.97782970097029]),('F04+',(.2,.1,.075,.125,0,1,2),[0,.2,.15,.2,.06,.23,-2,-2,.8]),('F04-',(.2,.1,.075,.125,0,-1,2),[0,.2,-.15,.2,-.06,.17,-2,-2,.8]),('F05',(.075,.04,.06,.125,90,1,3),[-.12,0,0,0,-.072,.024,-2,0,.6]),('F10',(.3,.01,.3,.1,60,1,100),[-.86602540378444,.5,-.68701695626238,-.062851558182358,-.68185171313914,.31066106623147,-1.9687726036306,6.8988594460097,.97661404863948]),('F15',(.16,.09,.13,.05,60,1,4),[-.3117691453624,.18,-.33486346998305,.080237030599153,-.30105428133049,.13547594731553,-.78770124293904,6.8868432422542,.99997041376351]),('F19',(.18,.06,.1,.1,45,1,-3),[.127279220613579,-.127279220613579,.0491986576346773,.0271608906349784,.0651589731723067,-.0811192887099360,1.73055835722373,-.561980595140032,.999340041172350]),('F20',(.2,.08,.09,.15,0,-1,-5),[0,-.4,.3,-.4,.12,-.34,D(10)/3,D(10)/3,.8]),('F21',(.14,.04,.11,.08,70,-1,3,0,'.65','-.30'),[-.112763114494309,.0410424171990802,-.0639604560719,.0766893881182544,-.0703472952439909,.0495721507698208,.549410352955280,-1.24826142787665,.997934472138169])]
for case,args,expected in k01:
    x=four(*args);checks('K01',case,[*x['va'],*x['vb'],*x['vp'],x['w3'],x['w4'],x['chi']],expected,['vAx','vAy','vBx','vBy','vPx','vPy','omega3','omega4','chi'])
# K02 and K06 independent local trajectory derivatives, including public worked/practice/reserved keys.
def slider(r,l,e,deg,s,w,a=0,u='.5',v='0',normal=None):
    r,l,e,w,a,u,v=map(lambda x:D(str(x)),[r,l,e,w,a,u,v]); q=m.pi*D(str(deg))/180
    def geom(t):
        z=q+w*t+a*t*t/2; A=r*V(m.cos(z),m.sin(z));h=e-A[1];p=s*m.sqrt(l*l-h*h);B=V(A[0]+p,e);R=B-A;P=A+u*R+(D(str(normal))/l if normal is not None else v)*J(R);return A,B,P,R
    A,B,P,R=geom(0);va,vb,vp,vr=[V(*[m.diff(lambda t:geom(t)[i][j],0) for j in range(2)]) for i in range(4)];aa,ab,ap,ar=[V(*[m.diff(lambda t:geom(t)[i][j],0,2) for j in range(2)]) for i in range(4)];W=cross(R,vr)/l**2;H=cross(R,ar)/l**2; dv=vb-va; t0=None if N(dv)<D('1e-75') else max(D(0),min(D(1),-m.fdot(va,dv)/m.fdot(dv,dv)));return dict(U=vb[0],W=W,H=H,va=va,vb=vb,vp=vp,aa=aa,ab=ab,ap=ap,p=R[0],h=R[1],c=[D('.008')*abs(w),D('.006')*abs(w-W),D('.005')*abs(W)],t=t0,mins=N(va if t0 is None else va+t0*dv),N=-W**2*R,T=H*J(R))
k02=[('F01',(.05,.15,0,90,1,10),[-.5,0,-.5,0,.08,.06,0,None,.5]),('F02',(.06,.18,.02,45,1,12),[-.5730464687,-2.850638828,-.4975511121,.3266640012,.096,.08910383297,.01425319414,.8608566897,.5685813859]),('F03',(.06,.18,.02,45,-1,12),[-.4451872963,2.850638828,-.4528004018,.3351879460,.096,.05489616703,.01425319414,1,.4451872963]),('F05',(.06,.18,0,0,1,12),[0,-4,.048,.468,.096,.096,.02,1,0]),('F13',(.06,.18,0,315,1,12),[.6325958638,-2.9104275,.5862756514,.3391579057,.096,.089462565,.0145521375,.7153830208,.6147726751]),('F14',(.06,.18,0,45,-1,12),[-.3856379012,2.9104275,-.4319581135,.3391579057,.096,.054537435,.0145521375,1,.3856379012]),('F16',(.02,.3,-.08,180,-1,10),[-.05533715711,-.6917144639,-.02736800499,-.1322134863,.08,.06415028678,.003458572319,.9288888889,.05333333333]),('F22',(.0625,.0625,0,45,-1,10),[0,10,-.2024093161,.3721149436,.08,0,.05,1,0]),('F23',(.24,.72,0,30,1,14),[-2.171853637,-4.098780306,-1.803651350,1.883201921,.112,.1085926818,.02049390153,.8773430485,2.141476565]),('F24',(.04,.12,-.02,60,1,8),[-.3589582099,-1.497594416,-.2897686574,.09581699193,.064,.05698556650,.007487972080,.09049319297,.3195864924]),('F25',(.08,.24,.03,120,-1,-15),[1.138778034,2.534175143,1.104072127,.3949773775,.12,.1052050509,.01267087572,.6935399135,1.123420807]),('F27',(.08,.2,.04,30,1,12),[-.48,-4.156921938,-.4301169367,.540399852,.096,.09694153163,.02078460969,1,.48]),('F28',(.08,.2,.04,150,-1,-12),[.48,4.156921938,.5298830633,.540399852,.096,.09694153163,.02078460969,1,.48]),('F29',(.06,.18,0,180,-1,12),[0,-4,-.048,-.468,.096,.096,.02,1,0])]
for case,args,expected in k02:
    x=slider(*args,u='.35',normal='.012');act=[x['U'],x['W'],*x['vp'],*x['c'],x['t'],x['mins']]; keys=['U','Omega','vPx','vPy','cO','cA','cB','t_min','minspeed'];
    for a,e,k in zip(act,expected,keys,strict=True):
        if e is None:check('K02',case,k,int(a is None),1)
        else:check('K02',case,k,a,e)
# K03 regular published fixtures. Differentiate compound D from geometry instead of reusing velocity closure.
for case,q,w,s,ds,h,expected in [('F01',0,5,1,1,'.02',[.12,.08,.2,.02,.2,.15,.0875,-2.5,-2.5,-1.875,.96,.8]),('F02',0,5,1,-1,'.02',[.12,.08,.04,.02,.2,.15,.3125,-2.5,-2.5,1.875,.96,.8]),('F08',30,5,1,1,'.02',[.133168437,.088356124,.206157753,.02,.026577446,.014086894,.013384756,-3.025859719,-.300799143,-.192999396,.990803663,.729893160]),('F10',0,5,-1,1,'.01',[.12,-.08,.163588989,.01,-.2,.15,.109711241,-2.5,-2.5,-3.441236008,.96,.435889894])]:
    x=four(.18,.06,.1,.1,q,s,w); B=x['B']; h=D(h); L=D('.1'); p=ds*m.sqrt(L**2-(h-B[1])**2); G=V(B[0]+p,h); z=D(q)*m.pi/180
    def Dx(t):
        B=pose(D('.18'),D('.06'),D('.1'),D('.1'),z+w*t,s)[1]; return B[0]+ds*m.sqrt(L**2-(h-B[1])**2)
    U=m.diff(Dx,0); W=cross(G-B,V(U,0)-x['vb'])/L**2;checks('K03',case,[*B,*G,*x['vb'],U,x['w3'],x['w4'],W,x['chi'],abs(p)/L],expected,['Bx','By','Dx','Dy','vBx','vBy','U','wAB','wCB','wBD','etaB','etaD'])
# K04 exact prescribed coordinate cases; independent length-rate equations.
for case,A,B,C,w,expected in [('F01',('.03','.04'),('.15','.09'),('.27','0'),2,['.0972','.1296','-.066',0,-25/28,11/28,-495/14000,-330/7000]),('F02',('0','.06'),('.08','.12'),('.17','0'),3,[0,D('.68')/3,-.08,0,-1.08,.96,-.1152,-.0864]),('F07',('.03','.04'),('.09','.12'),('.18','0'),2,[.09,.12,0,0,-1,0,0,0]),('F11',('0','-.06'),('.08','-.12'),('.17','0'),-3,[0,-D('.68')/3,-.08,0,1.08,-.96,-.1152,.0864])]:
    A,B,C=[V(*map(D,a)) for a in [A,B,C]]; R=B-A; S=B-C; va=w*J(A);M=m.matrix([[R[0],R[1]],[S[0],S[1]]]);vb=m.lu_solve(M,V(m.fdot(R,va),0));w3=cross(R,vb-va)/m.fdot(R,R);w4=cross(S,vb)/m.fdot(S,S);u3=va-w3*J(A);I13=J(u3)/w3;u42=-w4*J(C);I24=J(u42)/(w4-w); checks('K04',case,[*I13,*I24,w3,w4,*vb],expected,['I13x','I13y','I24x','I24y','w3','w4','vBx','vBy'])
# K05 primary fixture table and additional admissible F11/F21. Direct differentiation from four-bar poses.
k05=[('F01',(0,1,5,-3,.5,.25),[-1.666666667,-1.666666667,-13.814814815,1,-1,-.12,.243333333,-.37,-.315833333,.065833333,.8,2]),('F02',(0,1,0,6,.5,.25),[0,0,-2,-2,0,.24,.18,.24,.09,.285,.8,2]),('F02b',(0,1,0,-6,.5,.25),[0,0,2,2,0,-.24,-.18,-.24,-.09,-.285,.8,2]),('F05',(0,-1,-5,3,.5,-.25),[1.666666667,1.666666667,13.814814815,-1,-1,.12,.243333333,.37,-.315833333,-.065833333,.8,2]),('F06',(60,-1,-3,8,.5,.25),[-.887697463,.434126812,5.764186919,.630445110,-.457128129,-.151769145,.061173948,-.077458437,-.216554768,.014961728,.931803567,1.462714902]),('F07',(90,1,4,2,1.25,-.4),[-1.226450821,.685061791,4.015701610,4.507647541,-.08,-.64,-.444813332,-.514073636,-.485646119,-.336666712,.992039647,1.134960613]),('F08',(120,1,-2,-4,-.25,.4),[.304454605,-.521781842,1.823989565,-.706214546,.218564065,-.058564065,.099470978,.054725955,.203021328,-.134523804,.993807990,1.118033989]),('F21',(0,1,20,-100,2,1),[-6.666666667,-6.666666667,-203.703703704,33.333333333,-16,-4,2.333333333,-8,24.666666667,6.333333333,.8,2])]
for case,args,expected in k05:
    x=four(.16,.04,.09,.15,*args);checks('K05',case,[x['w3'],x['w4'],x['al3'],x['al4'],*x['aa'],*x['ab'],*x['ap'],x['chi'],x['kap']],expected,['w3','w4','alpha3','alpha4','aAx','aAy','aBx','aBy','aPx','aPy','s','kappa'])
# Proved rank-one F09: exact horizontal links; normalized tangent columns and first-order rhs.
# K01 rates are nonunique, so downstream K05 cannot give an independent singular classification.
# Exact rank-one compatibility and nullspace, independent of floating-point arithmetic.
for w3,w4 in [(F(3,2),F(0)),(F(0),F(6,7))]:
    check('K05','F09','exact rank-compatible witness',int(F(8,100)*w3+F(14,100)*w4==F(12,100)),1)
check('K05','F09','exact nonzero null vector',int(F(8,100)*F(7,4)+F(14,100)*(-1)==0),1)
x=four(.16,.06,.08,.14,179.9,1,2,0,.5,.25)
check('K05','F10','published chi',x['chi'],'.00161586017')
check('K05','F10','K01 guard excludes first',int(x['chi']<D('.019999999')),1)
xp=four(.16,.04,.09,.15,0,1,0,6,.5,.25);xm=four(.16,.04,.09,.15,0,1,0,-6,.5,.25)
for key in ['aa','ab','ap']:
    for i in range(2):check('K05','F02/F02b','known sign transformation '+key+str(i),xm[key][i],-xp[key][i])
for key in ['al3','al4']:check('K05','F02/F02b','known sign transformation '+key,xm[key],-xp[key])
k06=[('F01',(.05,.15,0,0,1,10,0,.5,0),[0,-3.333333333,-5,0,0,-6.6666666667,-5.8333333333,0]),('F02',(.04,.16,0,60,1,8,0,.5,0),[-.312610750217,-1.02429503946,-1.28,-2.21702503369,13.9603754777,-.960285613912,-1.12014280696,-1.10851251684]),('F03',(.06,.2,.025,40,1,-12,7,.4,.2),[.500308702676,2.76412725572,-6.88859478462,-5.23194628158,25.7006373931,-8.06446755631,-8.40533314961,-3.37434232329]),('F04',(.06,.2,.025,140,-1,12,-7,.4,-.2),[-.500308702676,-2.76412725572,6.88859478462,-5.23194628158,-25.7006373931,8.06446755631,8.40533314961,-3.37434232329]),('F05',(.05,.15,0,180,1,10,0,.5,0),[0,3.33333333333,5,0,0,3.33333333333,4.16666666667,0]),('F06',(.05,.15,0,90,1,0,15,.5,0),[0,0,-.75,0,0,-.75,-.75,0]),('F10',(.02,.3,0,90,1,10,0,.5,0),[-.2,0,0,-2,6.68153104781,.133630620956,.0668153104781,-1]),('F12',(.04,.2,0,90,1,10,0,.5,0),[-.4,0,0,-4,20.4124145232,.816496580928,.408248290464,-2]),('F13',(.04,.16,0,30,1,8,0,.5,0),[-.194914862438,-1.74574312189,-2.21702503369,-1.28,7.67927818177,-2.54723399550,-2.38212951460,-.64]),('F14',(.0625,.0625,0,60,1,10,0,.5,0),[-1.08253175473,-10,-3.125,-5.41265877365,0,-6.25,-4.6875,-2.70632938683]),('F15',(.0625,.0625,0,120,1,10,0,.5,0),[0,10,3.125,-5.41265877365,0,0,1.5625,-2.70632938683]),('F23',(.18,.72,0,35,1,18,0,.5,0),[-2.24293722914,-3.72467624955,-47.7729472229,-33.4509777680,44.9347247789,-53.0192041194,-50.3960756712,-16.7254888840]),('F25',(.035,.14,0,180,1,9,0,.5,0),[0,2.25,2.835,0,0,2.12625,2.480625,0]),('F26',(.045,.18,0,45,1,7,0,.5,0),[-.262743676079,-1.25723711419,-1.55917045252,-1.55917045252,8.51676754772,-1.56820384865,-1.56368715058,-.779585226258]),('F27',(.055,.19,.015,125,-1,-9,11,1.2,.4),[.450962099960,1.51336936538,2.05969603715,-3.99633610130,-20.9346264463,1.86021645980,.221786103811,.719475389320]),('F28',(.025,.25,0,90,1,6,0,.5,0),[-.15,0,0,-.9,3.61813613493,.0904534033733,.0452267016867,-.45]),('F31',(.03,.12,0,0,1,10,0,.5,0),[0,-2.5,-3,0,0,-3.75,-3.375,0])]
for case,args,expected in k06:
    x=slider(*args);checks('K06',case,[x['U'],x['W'],*x['aa'],x['H'],x['ab'][0],*x['ap']],expected,['U','W','aAx','aAy','H','aBx','aPx','aPy'])
# K07 full nominal rod/ram signed components derived by differentiation.
for mode,d,r,L,l,w,expected in [('CSL','.24','.18','.15','.30',4,[-.159774709914,-.507067086568,-.434176336192,.204194446597,-.056269253170,-.005655272727,-.006125833398,.060951272727]),('WH','.09','.12','.08','.16',5,[-.089193379632,.414303081767,1.341804591004,4.063013791771,-.274801580238,.086421098901,.195024662005,.620138901099])]:
    d,r,L,l=map(D,[d,r,L,l]);s=1 if mode=='CSL' else -1;h=L if s==1 else D(0);C=V(0,s*d)
    def geom(t):
        q=w*t;B=C+r*V(m.cos(q),m.sin(q));P=s*L*B/N(B);R=V(P[0]+m.sqrt(l*l-(h-P[1])**2),h);return P,R,R-P
    P,R,g=geom(0);vR=V(*[m.diff(lambda t:geom(t)[1][j],0) for j in range(2)]);aR=V(*[m.diff(lambda t:geom(t)[1][j],0,2) for j in range(2)]);vg=V(*[m.diff(lambda t:geom(t)[2][j],0) for j in range(2)]);ag=V(*[m.diff(lambda t:geom(t)[2][j],0,2) for j in range(2)]);W=cross(g,vg)/l**2;H=cross(g,ag)/l**2;checks('K07',mode,[vR[0],aR[0],W,H,*(-W**2*g),*(H*J(g))],expected,['V','A','wPR','alphaPR','normalx','normaly','tangentx','tangenty'])
# K07 static exact mathematical-cardinal tasks, independent differentiation of rho(t) e(beta(t)).
for case,rho,bdeg,Om,u,alpha,w,expected in [('F-S1','.4',0,3,'.2',-2,'.5',[0,1.2,.2,1.2,-3.1,.4]),('F-S2','.3',90,-4,'-.15',3,'-.2',[-1.2,0,1.2,-.15,-2.1,-5]),('F-S3','.5',180,-2,'.3',4,'-.1',[0,1.2,-.3,1,2.1,-.8]),('F-SIGN-R','.4',270,-2,'-.3',0,0,[1.2,0, .0,0,0,0])]:
    rho,u,w=map(D,[rho,u,w]);beta=m.pi*bdeg/180
    def traj(t):
        r=rho+u*t+w*t*t/2;b=beta+Om*t+alpha*t*t/2;return r*V(m.cos(b),m.sin(b))
    e=V(m.cos(beta),m.sin(beta));cor=2*Om*u*J(e);vel=V(*[m.diff(lambda t:traj(t)[i],0) for i in range(2)]);acc=V(*[m.diff(lambda t:traj(t)[i],0,2) for i in range(2)])
    if case=='F-SIGN-R':checks('K07',case,cor,expected[:2],['corx','cory'])
    else:checks('K07',case,[*cor,*vel,*acc],expected,['corx','cory','vBx','vBy','aBx','aBy'])
# K07 mathematical quadrature reference vs ordinary represented binary64 angles; no owner semantic alias inferred.
import math
for q in [math.pi/2,math.pi,3*math.pi/2]:
    axis=m.cos(D(q)) if q!=math.pi else m.sin(D(q))
    check('K07','represented beta','nonzero ordinary trig component',int(axis!=0),1)
fail=[r for r in rows if not r['passed']];print(json.dumps(dict(method='90-digit direct differentiation of published ideal reference givens; selected transcription checks, not native S4 tests',checks=len(rows),failures=len(fail),counts=dict(Counter(r['topic'] for r in rows)),failed=fail,rows=rows),indent=2));raise SystemExit(bool(fail))
