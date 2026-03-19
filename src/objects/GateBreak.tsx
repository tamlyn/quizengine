import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh, MeshStandardMaterial } from "three";

interface Fragment {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  rvx: number;
  rvy: number;
  rvz: number;
  opacity: number;
  width: number;
  height: number;
}

interface GateBreakProps {
  position: [number, number, number];
  color: string;
  fillWidth: number;
  fillHeight: number;
}

const COLS = 4;
const ROWS = 3;
const DURATION = 0.8;

export function GateBreak({
  position,
  color,
  fillWidth,
  fillHeight,
}: GateBreakProps) {
  const meshRefs = useRef<(Mesh | null)[]>([]);
  const matRefs = useRef<(MeshStandardMaterial | null)[]>([]);
  const done = useRef(false);

  /* eslint-disable react-hooks/purity -- random initial values for animation */
  const fragments = useMemo<Fragment[]>(() => {
    const frags: Fragment[] = [];
    const fw = fillWidth / COLS;
    const fh = fillHeight / ROWS;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cx = -fillWidth / 2 + fw * (col + 0.5);
        const cy = -fillHeight / 2 + fh * (row + 0.5);
        frags.push({
          x: cx,
          y: cy,
          z: 0,
          vx: (cx / fillWidth) * 6 + (Math.random() - 0.5) * 2,
          vy: 2 + Math.random() * 4,
          vz: 1 + Math.random() * 3,
          rx: 0,
          ry: 0,
          rz: 0,
          rvx: (Math.random() - 0.5) * 8,
          rvy: (Math.random() - 0.5) * 8,
          rvz: (Math.random() - 0.5) * 8,
          opacity: 0.85,
          width: fw,
          height: fh,
        });
      }
    }
    return frags;
  }, [fillWidth, fillHeight]);
  /* eslint-enable react-hooks/purity */

  /* eslint-disable react-hooks/immutability -- imperative animation in R3F useFrame */
  useFrame((_, delta) => {
    if (done.current) return;
    let allDone = true;
    for (let i = 0; i < fragments.length; i++) {
      const f = fragments[i];
      if (f.opacity <= 0) continue;
      allDone = false;

      f.x += f.vx * delta;
      f.y += f.vy * delta;
      f.z += f.vz * delta;
      f.vy -= 12 * delta;

      f.rx += f.rvx * delta;
      f.ry += f.rvy * delta;
      f.rz += f.rvz * delta;

      f.opacity -= delta / DURATION;
      if (f.opacity < 0) f.opacity = 0;

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.set(f.x, f.y, f.z);
        mesh.rotation.set(f.rx, f.ry, f.rz);
      }
      const mat = matRefs.current[i];
      if (mat) {
        mat.opacity = f.opacity;
      }
    }
    if (allDone) done.current = true;
  });
  /* eslint-enable react-hooks/immutability */

  if (done.current) return null;

  return (
    <group position={position}>
      {fragments.map((f, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[f.x, f.y, f.z]}
        >
          <planeGeometry args={[f.width, f.height]} />
          <meshStandardMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            color={color}
            transparent
            opacity={f.opacity}
            side={2}
          />
        </mesh>
      ))}
    </group>
  );
}
