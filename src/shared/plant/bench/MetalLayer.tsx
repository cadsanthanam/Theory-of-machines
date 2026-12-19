// Import the GPU code only after a successful WebGL2 probe. The SVG and all controls stay mounted.
import { useEffect, useRef } from 'react';
import type { Frame, Spec } from './spec';
import type { mount } from './machined';
export function MetalLayer({
  s,
  f,
  tilt,
  shadows,
  ready,
  fail,
}: {
  s: Spec;
  f: Frame;
  tilt: boolean;
  shadows: boolean;
  ready: (v: boolean) => void;
  fail: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    api = useRef<ReturnType<typeof mount> | null>(null),
    current = useRef({ f, tilt });
  current.current = { f, tilt };
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let live = true;
    const lost = () => {
      if (live) fail();
    };
    node.addEventListener('webglcontextlost', lost);
    if (
      typeof WebGL2RenderingContext === 'undefined' ||
      !node.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    )
      lost();
    else
      void import('./machined')
        .then(({ mount }) => {
          if (!live) return;
          const x = current.current;
          api.current = mount(node, s, x.f, shadows);
          api.current.draw(x.f, x.tilt);
          ready(true);
        })
        .catch(lost);
    return () => {
      live = false;
      node.removeEventListener('webglcontextlost', lost);
      api.current?.dispose();
      api.current = null;
    };
  }, [s, ready, fail, shadows]);
  useEffect(() => {
    try {
      api.current?.draw(f, tilt);
    } catch {
      fail();
    }
  }, [f, tilt, fail]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
