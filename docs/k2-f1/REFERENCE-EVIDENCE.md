# K2-F1 independent reference verification (executed, review-only)

Actual local Python/mpmath run at 80 decimal digits; explicit circle/line intersections and trajectory differentiation, not the production owner solvers. Reference values are selected authored candidate fixtures. Final run: **59 assertions, 0 failures**, plus 14 diagnostic rows. First run: 57/59; the harness used the WH open default d=.06 rather than F-W d=.09; corrected input and reran. This was a harness error, not an SSOT correction.

Rounded-fixture comparison tolerance 2e-9 in the quantity's own SI unit; analytical cross-checks 1e-65; boolean/lattice checks exact. Largest observed absolute discrepancy 3.8921618e-13 m/s² (CSL ram acceleration against rounded fixture). Neither this discrepancy nor working precision is an outward error enclosure or production accuracy guarantee.

## Executed records (values rounded for display here)
| Case | Actual | Expected/check | Assertions |
|---|---|---|---:|
| K01 F01 branch + | vB=(-.128435950904431737,-.019192675275983636) m/s; w3=-.979408371929427856, w4=1.442911676881457082 rad/s | authored rounded values; closure residual 5.3121198e-82 m/s | 5 |
| K01 F01 branch - | vB=(-.131918281646372325,.127687514512636194) m/s; w3=.382393446556293527, w4=-2.039926602254591411 rad/s | authored rounded values; closure residual 8.3343393e-82 m/s | 5 |
| K01 chi=.02, K05 s=.2 | both assembly branches independently constructed at each threshold | geometric conditioning matches threshold | 4 |
| K03 F01/F02 | U=.0875/.3125 m/s | same values, independent dyad roots | 2 |
| K04 F01 | I13=(.0972,.1296), I24x=-.066 m | same values, independent line intersections | 3 |
| K05 F01 and F04 | aB=(.243333333333333333,-.37), aP=(-.315833333333333333,.065833333333333333) m/s² | same rounded fixtures, reversed speed with same alpha | 8 |
| K05 F02 | aB=(.18,.24), aP=(.09,.285) m/s² | same, zero speed and nonzero alpha | 4 |
| K02 coordinate derivatives both roots | xq+=-.04179311751334204442673971, xq-=-.03551300495518087507717482 m/rad | direct differentiation vs analytic derivative | 2 |
| K06 root + | w=0: -.292551822593394310987178; w=±12: -8.046871002041899846152232 m/s² | chain rule with alpha=7 vs independent time differentiation | 3 |
| K06 root - | w=0: -.2485910346862661255402237; w=±12: -5.71074485151372060133241 m/s² | same chain rule test | 3 |
| K02 F31 / K06 F24 | xq=-.04179311751334204442673971 m/rad, ax=-.292551822593394310987178 m/s² | published fixtures, w=0, alpha=7 | 2 |
| M04 ordinary touch neighbors | D>0 on either side | not exact touch; both distinct roots | 2 |
| K07 CSL | V=-.1597747099142406115016577 m/s, A=-.5070670865683892161763014 m/s² | F-C rounded | 2 |
| K07 WH | V=-.08919337963180533990776146 m/s, A=.4143030817673808633326357 m/s² | F-W rounded | 2 |
| K07 CSL r=0, WH d=0 | V,A=(0,0) and (0,1) respectively | stationary and coaxial limits | 4 |
| K03 canonical speed | -0,+0 admitted and normalize +0; ±.05 rejected; ±20 admitted | exact lattice checks | 8 |
| Total | | | 59 |

## Boundary diagnostic records (not additional assertions)
Exact represented binary64 values were interpreted at high precision against exact decimal policy cutoffs, using a synthetic singleton enclosure only to explore policy logic. No actual certified singleton is asserted.
| Policy | binary64 hex | result |
|---|---|---|
| K01 | 0x1.47ae136800892p-6 | EXCLUDE |
| K01 | 0x1.47ae136800893p-6 | UNRESOLVED |
| K01 | 0x1.47ae136800894p-6 | UNRESOLVED |
| K01 | 0x1.47ae158dc2062p-6 | UNRESOLVED |
| K01 | 0x1.47ae158dc2063p-6 | UNRESOLVED |
| K01 | 0x1.47ae158dc2064p-6 | ADMIT |
| K05 additional | 0x1.9999999629fd9p-3 | EXCLUDE |
| K05 additional | 0x1.9999999629fdap-3 | UNRESOLVED |
| K05 additional | 0x1.9999999629fdbp-3 | UNRESOLVED |
| K05 additional | 0x1.9999999d09358p-3 | UNRESOLVED |
| K05 additional | 0x1.9999999d09359p-3 | UNRESOLVED |
| K05 additional | 0x1.9999999d0935ap-3 | ADMIT |

M04 ordinary represented q neighbors of pi/2 for r=l=.0625 m and e=0:
- 0x1.921fb54442d17p+0: D=3.134602636793191494886114e-34 m².
- 0x1.921fb54442d19p+0: D=1.010179084532424272680232e-34 m².
These are distinct roots mathematically, not certified production outputs or exact events.

## Reproduction
Original executed local file reference.py SHA-256 1914065b2d25bdfdb87827dec145ca7a1a519dcb25d611d287a1466d66d28f5f.
Original JSON stdout reference-results.json SHA-256 2a6e27a7591d702580abe5a0713c4bd8c70ebfcd3261bc1197dfffd0d68f0bc6.
Reproduction: Python 3 with mpmath; redirect stdout to reference-results.json. Full source and stdout provided separately to the coordinator in chat. This committed table is the summary of the actual run, not a claim that the full raw JSON is present in Git. No GitHub Actions, native runtime, certifying interval engine, qualification suite or browser tests invoked. Full fixture enumeration, exact-zero proof adjudication, static problem answers, native boundary and topology/event checks remain outstanding.

Reference construction: circle intersection with A=a(cos q,sin q), F=(g,0), t=F-A, d=norm(t), e=t/d, x=(b²-c²+d²)/(2d), B=A+x e+s sqrt(b²-x²) J e. Differentiate B(q(t)) and fixed material marker. K03 slider x=Bx+s_D sqrt(L²-(h-By)²). K02/06 slider x=r cos q+s sqrt(l²-(e-r sin q)²), q(t)=q+w t+a t²/2. K07 B=(r cos(wt),sign*d+r sin(wt)), P=sign*L*B/norm(B), ram x=Px+sqrt(l²-(h-Py)²), sign=+1 CSL and -1 WH, h=L CSL and 0 WH. K04 independent line intersections. These equations are offline reference methods only; no competing production owner or normative specification.
