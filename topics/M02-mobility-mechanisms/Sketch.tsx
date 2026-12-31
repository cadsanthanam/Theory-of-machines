// Draws one lesson drawing (sketches.ts) as SVG. Presentation only: every shape comes from sketchOf, which reads the counted case.
import { useEffect, useRef, useState } from 'react';
import { sketchFor } from './sketches';
import type { P2, Shape } from './sketches';

const MIN_LABEL_PX = 13; // rendered letter size (master U2: 12 px minimum)
const COLOURS = ['var(--moving)', 'var(--coupler)', 'var(--output)', 'var(--marker)', 'var(--moving)'];
const colour = (body: number) => (body === 0 ? 'var(--ground)' : COLOURS[(body - 1) % COLOURS.length]!);
const T = 0.13; // bar thickness in drawing units

/** Short strokes on the fixed side of a line from a to b (the right-hand side when walking from a to b). */
function hatch(a: P2, b: P2, key: string) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: P2 = [d[1], -d[0]];
  const count = Math.max(2, Math.round(len / 0.3));
  return Array.from({ length: count }, (_, i) => {
    const s = ((i + 0.5) * len) / count, x = a[0] + d[0] * s, y = a[1] + d[1] * s;
    return <line key={key + i} x1={x} y1={-y} x2={x + (n[0] - d[0]) * 0.2} y2={-(y + (n[1] - d[1]) * 0.2)} stroke="var(--ground)" strokeWidth={0.04} />;
  });
}

function draw(s: Shape, i: number, label: number) {
  const key = s.kind + i;
  switch (s.kind) {
    case 'bar': {
      const d = s.pts.map((p, n) => `${n ? 'L' : 'M'}${p[0]} ${-p[1]}`).join('') + (s.closed ? 'Z' : '');
      return <path key={key} d={d} fill={s.closed ? colour(s.body) : 'none'} fillOpacity={0.18} stroke={colour(s.body)} strokeWidth={T} strokeLinecap="round" strokeLinejoin="round" />;
    }
    case 'disk': return <circle key={key} cx={s.c[0]} cy={-s.c[1]} r={s.r} fill={colour(s.body)} fillOpacity={0.18} stroke={colour(s.body)} strokeWidth={T * 0.8} />;
    case 'block': return <rect key={key} x={s.c[0] - s.w / 2} y={-s.c[1] - s.h / 2} width={s.w} height={s.h} rx={0.06} transform={`rotate(${-s.deg} ${s.c[0]} ${-s.c[1]})`} fill="var(--surface)" stroke={colour(s.body)} strokeWidth={T * 0.8} />;
    case 'track': return <g key={key}><line x1={s.a[0]} y1={-s.a[1]} x2={s.b[0]} y2={-s.b[1]} stroke="var(--ground)" strokeWidth={0.07} strokeLinecap="round" />{hatch(s.a, s.b, key)}</g>;
    case 'rod': {
      const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n: P2 = [-(s.b[1] - s.a[1]) / len, (s.b[0] - s.a[0]) / len];
      const wall = (p: P2, flip: boolean, k: string) => { const a: P2 = [p[0] - n[0] * 0.3, p[1] - n[1] * 0.3], b: P2 = [p[0] + n[0] * 0.3, p[1] + n[1] * 0.3]; return <g key={k}><line x1={a[0]} y1={-a[1]} x2={b[0]} y2={-b[1]} stroke="var(--ground)" strokeWidth={0.07} strokeLinecap="round" />{flip ? hatch(a, b, k) : hatch(b, a, k)}</g>; };
      return <g key={key}><line x1={s.a[0]} y1={-s.a[1]} x2={s.b[0]} y2={-s.b[1]} stroke={colour(s.body)} strokeWidth={s.body === 0 ? 0.08 : T} strokeLinecap="round" />{s.body === 0 && [wall(s.a, false, key + 'a'), wall(s.b, true, key + 'b')]}</g>;
    }
    case 'support': {
      const [x, y] = s.p, base = y - 0.55;
      return <g key={key}><path d={`M${x - 0.34} ${-base}L${x} ${-y}L${x + 0.34} ${-base}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={0.06} strokeLinejoin="round" />{hatch([x - 0.46, base], [x + 0.46, base], key)}<line x1={x - 0.46} y1={-base} x2={x + 0.46} y2={-base} stroke="var(--ground)" strokeWidth={0.07} strokeLinecap="round" /></g>;
    }
    case 'foot': { const r = (s.deg * Math.PI) / 180, dx = Math.cos(r) * 0.38, dy = Math.sin(r) * 0.38; return <line key={key} x1={s.p[0] - dx} y1={-(s.p[1] - dy)} x2={s.p[0] + dx} y2={-(s.p[1] + dy)} stroke={colour(s.body)} strokeWidth={T} strokeLinecap="round" />; }
    case 'pin': return <circle key={key} cx={s.p[0]} cy={-s.p[1]} r={0.13} fill="var(--surface)" stroke="var(--text)" strokeWidth={0.05} />;
    case 'touch': return <circle key={key} cx={s.p[0]} cy={-s.p[1]} r={0.07} fill="var(--text)" />;
    case 'letter': return <text key={key} x={s.p[0]} y={-s.p[1]} fontSize={label} fontWeight={600} fill="var(--text)">{s.text}</text>;
  }
}

/** A drawing of one counted case, with the same content in words for a reader who cannot see it. */
export function Sketch({ caseId, title, wordsOpen = false }: { caseId: string; title: string; wordsOpen?: boolean }) {
  const sketch = sketchFor(caseId), { x, y, w, h } = sketch.box;
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(60);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0) setScale(r.width / w); });
    observer.observe(node);
    return () => observer.disconnect();
  }, [w]);
  const label = Math.max(MIN_LABEL_PX / scale, 0.2);
  return <figure className="mob-figure" data-testid={`mob-sketch-${caseId}`}>
    <svg ref={svg} className="mob-sketch" viewBox={`${x} ${-(y + h)} ${w} ${h}`} style={{ maxWidth: Math.round(w * 78) }} role="img" aria-label={`${title}. ${sketch.words.join(' ')}`}>
      {sketch.shapes.map((s, i) => draw(s, i, label))}
    </svg>
    <figcaption>{title}. Hatching marks the fixed frame.</figcaption>
    <details className="mob-words" open={wordsOpen}><summary>The drawing in words</summary><ul>{sketch.words.map((line) => <li key={line}>{line}</li>)}</ul></details>
  </figure>;
}
