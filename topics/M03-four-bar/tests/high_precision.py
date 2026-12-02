"""Test-only M03 closure check. Python 3 + mpmath 1.3.0; no application imports.
Reference: 80-decimal triangle bearing and cosine law, independent of candidate factors.
Run: python high_precision.py > high-precision-results.json
"""
import json, math, random
import mpmath as mp
mp.mp.dps = 80
PI, TAU = math.pi, 2 * math.pi

def domain(L):
    g,a,b,c = L
    lo,hi,m,M = abs(b-c),b+c,abs(g-a),g+a
    def F(t):
        return 0.0 if t==m else PI if t==M else 2*math.asin(math.sqrt((t*t-m*m)/(4*g*a)))
    return (0.0 if lo<=m else F(lo), PI if hi>=M else F(hi))

def candidate(L,t,sign):
    g,a,b,c=L; alpha,beta=domain(L); lo,hi,m,M=abs(b-c),b+c,abs(g-a),g+a
    r=t if t<=PI else TAU-t
    da=t-alpha if t<=PI else (TAU-alpha)-t
    db=beta-t if t<=PI else t-(TAU-beta)
    dx=g-a+2*a*math.sin(r/2)**2; dy=-(1 if t<=PI else -1)*a*math.sin(r)
    d=math.hypot(g-a,2*math.sqrt(g*a)*math.sin(r/2))
    low=m*m-lo*lo+4*g*a*math.sin(r/2)**2 if lo<=m else 4*g*a*math.sin((r+alpha)/2)*math.sin(da/2)
    high=hi*hi-M*M+4*g*a*math.sin((PI-r)/2)**2 if hi>=M else 4*g*a*math.sin((beta+r)/2)*math.sin(db/2)
    assert low>0 and high>0 and d>0
    h=math.sqrt(low*high)/(2*d); x=((b-c)*(b+c)+d*d)/(2*d)
    A=(g-dx,-dy); B=(A[0]+x*dx/d-sign*h*dy/d,A[1]+x*dy/d+sign*h*dx/d)
    ab=(B[0]-A[0],B[1]-A[1]); dbv=(B[0]-g,B[1])
    mu=math.atan2(abs(ab[0]*dbv[1]-ab[1]*dbv[0]),ab[0]*dbv[0]+ab[1]*dbv[1])
    residual=max(abs(math.hypot(*A)-a),abs(math.hypot(*ab)-b),abs(math.hypot(*dbv)-c))/1000
    return B,mu,h,residual

def oracle(L,t,sign):
    g,a,b,c=map(mp.mpf,L); t=mp.mpf(t)
    A=(a*mp.cos(t),a*mp.sin(t)); dx=g-A[0]; dy=-A[1]; d=mp.sqrt(dx*dx+dy*dy)
    assert abs(b-c)<d<b+c
    phi=mp.atan2(dy,dx)+sign*mp.acos((b*b+d*d-c*c)/(2*b*d))
    B=(A[0]+b*mp.cos(phi),A[1]+b*mp.sin(phi)); mu=mp.acos((b*b+c*c-d*d)/(2*b*c))
    return B,mu

def run():
    rng=random.Random(20261202); sets=[(50,20,50,20),(60,60,40,40),(50,50,40,30),(70,30,50,40),(40,30,20,30),(40,30,30,20),(50,20,40,30),(300,299,300,299),(10,10,10,10)]
    for _ in range(120):
        L=tuple(rng.randint(10,300) for _ in range(4))
        if max(L)<sum(L)-max(L): sets.append(L)
    count=0; maxpos=0.; maxang=0.; maxres=0.; worst=None
    for L in sets:
        alpha,beta=domain(L)
        if not alpha<beta: raise AssertionError((L,alpha,beta))
        # interior and 1e-9 / 1e-8 rad from both ends (outside 1e-10 guard)
        ts=[alpha+(beta-alpha)*q for q in (.2,.5,.8)]
        for eps in (1e-9,1e-8,1e-6):
            if 2*eps<beta-alpha: ts.extend([alpha+eps,beta-eps])
        for t in ts:
            for angle in (t,TAU-t):
                for sign in (-1,1):
                    B,mu,h,res=candidate(L,angle,sign); R,rm=oracle(L,angle,sign)
                    errors=[float(abs(mp.mpf(x)-y))/1000 for x,y in zip(B,R)]
                    pe=max(errors); ae=float(abs(mp.mpf(mu)-rm)); count+=1
                    if pe>maxpos: maxpos=pe; worst={'rolesMm':L,'thetaRad':angle,'branch':sign,'positionErrorM':pe}
                    maxang=max(maxang,ae); maxres=max(maxres,res)
                    assert all(e<=1e-10+1e-8*float(abs(y))/1000 for e,y in zip(errors,R)), (L,angle,errors)
                    assert ae<=1e-9+1e-8*float(abs(rm)),(L,angle,ae)
                    assert res<=1e-9*max(L)/1000 and h>0,(L,angle,res)
    return {'scope':'Interior and near-boundary comparison of proposed floating-point factors against independent 80-decimal mpmath bearing/cosine-law reference; not production implementation.', 'seed':20261202,'randomChainsAttempted':120,'geometrySets':len(sets),'poseComparisons':count,'maxCoordinateErrorM':maxpos,'maxTransmissionAngleErrorRad':maxang,'maxClosureResidualM':maxres,'worstCoordinateCase':worst,'python':__import__('sys').version.split()[0],'mpmath':mp.__version__}
if __name__=='__main__': print(json.dumps(run(),indent=2))
