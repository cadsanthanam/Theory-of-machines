"""K03/K07 reference. Differentiate geometric positions in SI, without application code.
Run with --check to compare fixture files, or --write to regenerate after review.
"""
from dataclasses import dataclass
from math import sin, cos, pi
from pathlib import Path
import argparse
import json

ROOT = Path(__file__).resolve().parents[3]


@dataclass(frozen=True)
class Coordinate:
    x: float
    v: float = 0
    a: float = 0

    def __add__(self, other):
        return Coordinate(self.x + other.x, self.v + other.v, self.a + other.a)

    def __mul__(self, other):
        return Coordinate(self.x * other.x, self.v * other.x + self.x * other.v,
                          self.a * other.x + 2 * self.v * other.v + self.x * other.a)

    def scale(self, factor):
        return self * Coordinate(factor)

    def power(self, n):
        x = self.x
        return Coordinate(x**n, n*x**(n-1)*self.v,
                          n*x**(n-1)*self.a + n*(n-1)*x**(n-2)*self.v**2)


def case(mechanism, degrees, rate):
    d, r, lever, rod = [mm/1000 for mm in mechanism]
    t = degrees*pi/180
    cx, cy = r*cos(t), r*sin(t)
    x = Coordinate(cx, -rate*cy, -rate**2*cx)
    y = Coordinate(cy+d, rate*cx, -rate**2*cy)
    rho = (x*x + y*y).power(0.5)
    ex, ey = x*rho.power(-1), y*rho.power(-1)
    px, py = ex.scale(lever), ey.scale(lever)
    dy = Coordinate(lever) + py.scale(-1)
    dx = (Coordinate(rod*rod) + (dy*dy).scale(-1)).power(0.5)
    ram = px + dx
    # Unit-vector derivatives yield angular rates independently of the velocity split.
    w = ex.x*ey.v - ey.x*ex.v
    alpha = ex.x*ey.a - ey.x*ex.a
    common = dict(B=[x.x,y.x], P=[px.x,py.x], R=[ram.x,lever],
                  e=[ex.x,ey.x], t=[-ey.x,ex.x], omegaL=w)
    v = dict(**common, vB=[x.v,y.v], along=rho.v, across=w*rho.x,
             vP=[px.v,py.v], vR=ram.v, omegaRod=(dx.x*dy.v - dy.x*dx.v)/rod**2)
    a = dict(**common, s=rho.v, aB=[x.a,y.a], towardO=rho.x*w*w,
             path=rho.x*alpha, slide=rho.a, coriolis=2*w*rho.v, alphaL=alpha,
             aP=[px.a,py.a], aR=ram.a, residual=0)
    return v, a


def fixtures():
    base = [200,100,180,270]
    poses = [(base, t, pi) for t in (0,30,90,120,150,210,270,330,360)]
    poses += [(base,30,-pi), ([200,60,180,270],123,pi),
              ([240,90,300,400],45,4*pi/3), ([300,120,300,420],240,4),
              ([160,60,220,320],300,2*pi), ([220,80,200,300],50,4*pi/3),
              ([180,90,160,240],250,3), ([250,100,240,360],90,pi),
              ([250,100,240,360],270,pi)]
    for index, topic in enumerate(('K03','K07')):
        cases = []
        for dims, deg, rate in poses:
            # K03 inherits the positive-rate domain of M05. Only K07 exposes reverse motion.
            if topic == 'K03' and rate < 0:
                deg, rate = 60, -rate
            rig = dict(zip(('dMm','rMm','LMm','rodMm'),dims))
            cases.append(dict(rig=rig, degrees=deg, omega=rate, expected=case(dims,deg,rate)[index]))
        path = next((ROOT/'topics').glob(topic+'-*'))/'tests/reference.json'
        payload = dict(source='chapters/CH02-kinematics/reference/shaper_fixtures.py', cases=cases)
        yield path, json.dumps(payload,indent=2,allow_nan=False)+'\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--check', action='store_true')
    action.add_argument('--write', action='store_true')
    for path, data in fixtures():
        if parser.parse_args().write:
            path.write_text(data,encoding='utf8')
        elif path.read_text(encoding='utf8') != data:
            raise SystemExit('Fixture differs at '+str(path))
        print(path.relative_to(ROOT), 'verified')
