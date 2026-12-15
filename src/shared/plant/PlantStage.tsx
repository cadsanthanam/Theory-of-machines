import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Rung } from './rungs';
import { shouldStepDown } from './rungs';

// The only module that imports three.js; loaded lazily and never for a poster visit (U7).
// One shared lighting setup for every station (chapter SSOT R5): image-based environment light from
// three.js's own procedural room (no external asset), one soft key light, tone mapping, no shadows.
function SharedLighting({ rung }: { rung: Exclude<Rung, 'poster'> }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    if (rung !== 'full') return;
    const generator = new PMREMGenerator(gl), target = generator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    return () => { scene.environment = null; target.dispose(); generator.dispose(); };
  }, [gl, scene, rung]);
  return <>{rung === 'light' && <hemisphereLight args={[0xffffff, 0x8899aa, 1.1]} />}<directionalLight position={[3, 5, 4]} intensity={rung === 'full' ? 0.6 : 1.4} /></>;
}

// Counts frame intervals only while the learner has the machine running.
function FrameProbe({ active, onSlow }: { active: boolean; onSlow: () => void }) {
  const samples = useRef<number[]>([]);
  useFrame((_, delta) => {
    if (!active) return;
    samples.current.push(delta * 1000);
    if (samples.current.length >= 130) {
      const slow = shouldStepDown(samples.current);
      samples.current = [];
      if (slow) onSlow();
    }
  });
  return null;
}

export interface PlantStageProps {
  rung: Exclude<Rung, 'poster'>;
  playing: boolean;
  label: string;
  onContextLost: () => void;
  onSlow: () => void;
  /** Called once the WebGL context exists, so the shell can tell a stopped view from one that never loaded. */
  onReady: () => void;
  children: ReactNode;
}
export default function PlantStage({ rung, playing, label, onContextLost, onSlow, onReady, children }: PlantStageProps) {
  return (
    <div role="img" aria-label={label} className="size-full">
      <Canvas
        frameloop={playing ? 'always' : 'demand'}
        dpr={rung === 'full' ? [1, 2] : 1}
        camera={{ position: [2.2, 1.6, 3], fov: 35 }}
        gl={{ antialias: rung === 'full', toneMapping: ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          onReady();
          gl.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); onContextLost(); });
        }}
      >
        <SharedLighting rung={rung} />
        <FrameProbe active={playing} onSlow={onSlow} />
        {children}
      </Canvas>
    </div>
  );
}
