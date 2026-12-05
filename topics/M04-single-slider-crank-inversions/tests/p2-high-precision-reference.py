import mpmath as mp, math, json
mp.mp.dps=120
def exact(x):
 n,d=float(x).as_integer_ratio();return mp.mpf(n)/d
def dec(x):return mp.nstr(x,110)
def v(x,y):return [x,y]
def sub(x,y):return [x[0]-y[0],x[1]-y[1]]
def dot(x,y):return sum(a*b for a,b in zip(x,y))
def angle(x):return mp.atan2(x[1],x[0])
def data(mode,r0,l0,e0,b,q0):
 r,l,e,q=map(exact,[r0,l0,e0,q0]); u=v(mp.cos(q),mp.sin(q));z=v(mp.mpf(0),mp.mpf(0));unit=v(mp.mpf(1),mp.mpf(0))
 if mode=='rod':
  O=[r*x for x in u];A=z;B=v(l,mp.mpf(0));F=None;delta=sub(B,O);s=mp.sqrt(dot(delta,delta));guide=[x/s for x in delta];D=p=h=None
 else:
  # direct circle/line quadratic: line origin + s*w; circle centered at fixed A (or at B for inverse slider).
  if mode=='frame': O=z;F=v(mp.mpf(0),e);A=[r*x for x in u];base=F;w=unit;center=A
  elif mode=='crank': O=z;A=v(r,mp.mpf(0));F=None;base=O;w=u;center=A
  else: B=z;F=None;base=v(r*u[0],r*u[1]);w=unit;center=B
  if mode=='slider':
   # A = r*u - s*w; project circle B onto the line of A.
   delta=sub(base,center);projection=dot(delta,w);offset=delta[1];D=l*l-offset*offset;s=projection+b*mp.sqrt(D);O=v(-s,mp.mpf(0));A=sub(base,v(s,mp.mpf(0)));guide=w
  else:
   delta=sub(center,base);projection=dot(delta,w);off=[delta[0]-projection*w[0],delta[1]-projection*w[1]];D=l*l-dot(off,off);s=projection+b*mp.sqrt(D);B=[base[i]+s*w[i] for i in range(2)];guide=w
  p=dot(sub(B,A),guide);h=e-A[1] if mode=='frame' else None
 theta=[angle(guide),angle(sub(A,O)),angle(sub(B,A)),angle(guide)]
 out={'s':dec(s),'theta':list(map(dec,theta)),'O':list(map(dec,O)),'A':list(map(dec,A)),'B':list(map(dec,B)),'guideUnit':list(map(dec,guide))}
 if F is not None:out['F']=list(map(dec,F))
 if D is not None:out['D']=dec(D);out['p']=dec(p)
 if h is not None:out['h']=dec(h);out['x']=dec(s)
 return {'p':{'mode':mode,'r':r0,'l':l0,'e':e0,'branch':b},'q':q0,'expected':out}
poses=[]
for mode,r,l,e,b,deg in [('frame',.04,.12,.03,1,37),('frame',.04,.12,.03,-1,211),('crank',.05,.15,0,1,37),('crank',.04,.12,0,-1,211),('rod',.05,.15,0,1,37),('rod',.1,.06,0,1,307),('slider',.05,.15,0,1,81),('slider',.04,.12,0,-1,139)]:poses.append(data(mode,r,l,e,b,deg*math.pi/180))
# independent true-angle formula from exact stored dyadics, not rounded aliases.
def turn(q):return q+2*mp.pi if q<0 else q
r,l=map(exact,[.1,.06]);t=mp.asin(l/r);events=[{'p':{'mode':'frame','r':.1,'l':.06,'e':0,'branch':1},'kind':'branch-meeting','angles':list(map(dec,[t,mp.pi-t,mp.pi+t,2*mp.pi-t]))}]
for r0,l0,e0,b in [(.04,.12,.03,1),(.04,.12,.03,-1),(.05,.15,.03,1)]:
 r,l,e=map(exact,[r0,l0,e0]);qo=mp.atan2(e,mp.sqrt((l+r)**2-e**2));qi=turn(mp.atan2(-e,-mp.sqrt((l-r)**2-e**2)))
 if b==-1:qo=(mp.pi-qo)%(2*mp.pi);qi=(mp.pi-qi)%(2*mp.pi)
 events.append({'p':{'mode':'frame','r':r0,'l':l0,'e':e0,'branch':b},'kind':'stroke','angles':list(map(dec,sorted([qo,qi])))})
r,l=map(exact,[.05,.15]);q=mp.acos(r/l);events.append({'p':{'mode':'rod','r':.05,'l':.15,'e':0,'branch':1},'kind':'guide-extremum','angles':list(map(dec,[q,2*mp.pi-q]))})
result={'method':'mpmath 120 decimal digits, exact dyadic binary64 inputs; independent direct circle-line quadratic/vector projection and atan2, analytic asin/acos/collinearity extrema. Values rounded to 110 significant digits, not formal outward proof.','poses':poses,'events':events}
open('/tmp/m04-p2-hp.json','w').write(json.dumps(result,separators=(',',':'))+'\n')
print(json.dumps({'method':result['method'],'poses':len(poses),'events':sum(len(x['angles']) for x in events),'eventData':events},separators=(',',':')))
