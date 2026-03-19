import { useRef, useState, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh, MeshStandardMaterial } from "three";
import { useGameStore, type PowerUpType } from "../store";
import {
  laneX,
  GATE_SPACING,
  LANE_COUNT,
  POWERUP_SPAWN_CHANCE,
} from "../constants";

interface PowerUpItemProps {
  type: PowerUpType;
  position: [number, number, number];
}

const POWER_UP_COLOURS: Record<PowerUpType, string> = {
  shield: "#3498db",
  magnet: "#f1c40f",
  doublePoints: "#e74c3c",
};

const COLLECT_DURATION = 0.6;
const BURST_COUNT = 8;

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  opacity: number;
}

function PowerUpBurst({
  position,
  color,
  active,
}: {
  position: [number, number, number];
  color: string;
  active: boolean;
}) {
  const meshRefs = useRef<(Mesh | null)[]>([]);
  const matRefs = useRef<(MeshStandardMaterial | null)[]>([]);
  const started = useRef(false);
  const done = useRef(false);

  /* eslint-disable react-hooks/purity -- random initial values for animation */
  const particles = useMemo<BurstParticle[]>(() => {
    const ps: BurstParticle[] = [];
    for (let i = 0; i < BURST_COUNT; i++) {
      const angle = (i / BURST_COUNT) * Math.PI * 2;
      ps.push({
        x: 0,
        y: 0,
        z: 0,
        vx: Math.cos(angle) * (2 + Math.random() * 2),
        vy: 1 + Math.random() * 3,
        vz: Math.sin(angle) * (2 + Math.random() * 2),
        opacity: 1,
      });
    }
    return ps;
  }, []);
  /* eslint-enable react-hooks/purity */

  /* eslint-disable react-hooks/immutability -- imperative animation in R3F useFrame */
  useFrame((_, delta) => {
    if (!active || done.current) return;
    started.current = true;

    let allDone = true;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.opacity <= 0) continue;
      allDone = false;

      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.z += p.vz * delta;
      p.vy -= 6 * delta;

      p.opacity -= delta / COLLECT_DURATION;
      if (p.opacity < 0) p.opacity = 0;

      const mesh = meshRefs.current[i];
      if (mesh) mesh.position.set(p.x, p.y, p.z);
      const mat = matRefs.current[i];
      if (mat) mat.opacity = p.opacity;
    }
    if (allDone) done.current = true;
  });
  /* eslint-enable react-hooks/immutability */

  if (!active || done.current) return null;

  return (
    <group position={position}>
      {particles.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[p.x, p.y, p.z]}
        >
          <sphereGeometry args={[0.1, 6, 6]} />
          <meshStandardMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            color={color}
            emissive={color}
            emissiveIntensity={0.8}
            transparent
            opacity={p.opacity}
          />
        </mesh>
      ))}
    </group>
  );
}

function PowerUpItem({ type, position }: PowerUpItemProps) {
  const meshRef = useRef<Mesh>(null);
  const matRef = useRef<MeshStandardMaterial>(null);
  const collected = useRef(false);
  const collectTimer = useRef(0);
  const [burst, setBurst] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // Collection animation: scale up + fade out
    if (collected.current) {
      if (collectTimer.current > 0) {
        collectTimer.current -= delta;
        const t = 1 - collectTimer.current / COLLECT_DURATION;
        meshRef.current.scale.setScalar(1 + t * 2);
        if (matRef.current) {
          matRef.current.opacity = 1 - t;
          matRef.current.emissiveIntensity = 0.5 + t * 2;
        }
        if (collectTimer.current <= 0) {
          meshRef.current.visible = false;
        }
      }
      return;
    }

    meshRef.current.rotation.y += delta * 2;
    meshRef.current.rotation.x += delta * 0.5;
    meshRef.current.position.y =
      position[1] + Math.sin(Date.now() * 0.003) * 0.3;

    const state = useGameStore.getState();
    if (state.phase !== "playing") return;

    const dx = Math.abs(laneX(state.lane) - position[0]);
    const dz = Math.abs(state.playerZ - position[2]);

    if (dx < 1.5 && dz < 1.5) {
      collected.current = true;
      collectTimer.current = COLLECT_DURATION;
      setBurst(true);
      state.collectPowerUp(type);
    }
  });

  const color = POWER_UP_COLOURS[type];

  return (
    <>
      <mesh ref={meshRef} position={position}>
        <icosahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
        />
      </mesh>
      <PowerUpBurst position={position} color={color} active={burst} />
    </>
  );
}

interface SpawnedPowerUp {
  z: number;
  lane: number;
  type: PowerUpType;
}

const TYPES: PowerUpType[] = ["shield", "magnet", "doublePoints"];

export function PowerUpManager() {
  const spawnedRef = useRef<SpawnedPowerUp[]>([]);
  const nextSpawnZ = useRef(-GATE_SPACING / 2);
  const [spawned, setSpawned] = useState<SpawnedPowerUp[]>([]);

  const phase = useGameStore((s) => s.phase);

  useEffect(() => {
    if (phase === "playing") {
      spawnedRef.current = [];
      setSpawned([]); // eslint-disable-line react-hooks/set-state-in-effect -- intentional reset on game restart
      nextSpawnZ.current = -GATE_SPACING / 2;
    }
  }, [phase]);

  useFrame(() => {
    const { playerZ, phase: p } = useGameStore.getState();
    if (p !== "playing") return;

    let changed = false;

    while (nextSpawnZ.current > playerZ - GATE_SPACING * 4) {
      if (Math.random() < POWERUP_SPAWN_CHANCE) {
        spawnedRef.current.push({
          z: nextSpawnZ.current,
          lane: Math.floor(Math.random() * LANE_COUNT),
          type: TYPES[Math.floor(Math.random() * TYPES.length)],
        });
        changed = true;
      }
      nextSpawnZ.current -= GATE_SPACING;
    }

    const before = spawnedRef.current.length;
    spawnedRef.current = spawnedRef.current.filter(
      (sp) => sp.z < playerZ + GATE_SPACING,
    );
    if (spawnedRef.current.length !== before) changed = true;

    if (changed) setSpawned([...spawnedRef.current]);
  });

  return (
    <>
      {spawned.map((p) => (
        <PowerUpItem
          key={`${p.z}-${p.lane}`}
          type={p.type}
          position={[laneX(p.lane), 1.5, p.z]}
        />
      ))}
    </>
  );
}
