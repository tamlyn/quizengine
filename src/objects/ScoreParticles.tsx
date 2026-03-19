import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import type { Mesh, MeshStandardMaterial } from "three";

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  opacity: number;
}

interface ScoreParticlesProps {
  position: [number, number, number];
  points: number;
}

const PARTICLE_COUNT = 5;
const DURATION = 1.2;

export function ScoreParticles({ position, points }: ScoreParticlesProps) {
  const textRef = useRef<Mesh>(null);
  const particleRefs = useRef<(Mesh | null)[]>([]);
  const particleMatRefs = useRef<(MeshStandardMaterial | null)[]>([]);
  const done = useRef(false);
  const textY = useRef(0);
  const textOpacity = useRef(1);

  /* eslint-disable react-hooks/purity -- random initial values for animation */
  const particles = useMemo<Particle[]>(() => {
    const ps: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      ps.push({
        x: (Math.random() - 0.5) * 1.5,
        y: 0,
        z: (Math.random() - 0.5) * 0.5,
        vx: (Math.random() - 0.5) * 2,
        vy: 4 + Math.random() * 4,
        vz: (Math.random() - 0.5) * 1,
        opacity: 1,
      });
    }
    return ps;
  }, []);
  /* eslint-enable react-hooks/purity */

  /* eslint-disable react-hooks/immutability -- imperative animation in R3F useFrame */
  useFrame((_, delta) => {
    if (done.current) return;

    // Text rises and fades
    textY.current += 3 * delta;
    textOpacity.current -= delta / DURATION;
    if (textOpacity.current < 0) textOpacity.current = 0;

    if (textRef.current) {
      textRef.current.position.y = textY.current;
    }

    // Particles rise and scatter
    let allDone = textOpacity.current <= 0;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.opacity <= 0) continue;
      allDone = false;

      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.z += p.vz * delta;
      p.vy -= 2 * delta; // light gravity for floaty feel

      p.opacity -= delta / DURATION;
      if (p.opacity < 0) p.opacity = 0;

      const mesh = particleRefs.current[i];
      if (mesh) {
        mesh.position.set(p.x, p.y, p.z);
      }
      const mat = particleMatRefs.current[i];
      if (mat) {
        mat.opacity = p.opacity;
      }
    }
    if (allDone) done.current = true;
  });
  /* eslint-enable react-hooks/immutability */

  if (done.current) return null;

  return (
    <group position={position}>
      {/* Rising score text */}
      <Text
        ref={textRef}
        position={[0, 0, 0]}
        fontSize={0.9}
        color="#f1c40f"
        anchorY="middle"
        textAlign="center"
        outlineWidth={0.04}
        outlineColor="#000000"
        depthOffset={-1}
        fillOpacity={textOpacity.current}
      >
        +{points}
      </Text>

      {/* Gold particles */}
      {particles.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            particleRefs.current[i] = el;
          }}
          position={[p.x, p.y, p.z]}
        >
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshStandardMaterial
            ref={(el) => {
              particleMatRefs.current[i] = el;
            }}
            color="#f1c40f"
            emissive="#f1c40f"
            emissiveIntensity={0.8}
            transparent
            opacity={p.opacity}
          />
        </mesh>
      ))}
    </group>
  );
}
