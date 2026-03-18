import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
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

function PowerUpItem({ type, position }: PowerUpItemProps) {
  const meshRef = useRef<Mesh>(null);
  const collected = useRef(false);

  useFrame((_, delta) => {
    if (!meshRef.current || collected.current) return;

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
      meshRef.current.visible = false;
      state.collectPowerUp(type);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[0.4, 0]} />
      <meshStandardMaterial
        color={POWER_UP_COLOURS[type]}
        emissive={POWER_UP_COLOURS[type]}
        emissiveIntensity={0.5}
      />
    </mesh>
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
  const [, forceRender] = useState(0);

  const phase = useGameStore((s) => s.phase);

  useEffect(() => {
    if (phase === "playing") {
      spawnedRef.current = [];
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
      (p) => p.z < playerZ + GATE_SPACING,
    );
    if (spawnedRef.current.length !== before) changed = true;

    if (changed) forceRender((v) => v + 1);
  });

  return (
    <>
      {spawnedRef.current.map((p) => (
        <PowerUpItem
          key={`${p.z}-${p.lane}`}
          type={p.type}
          position={[laneX(p.lane), 1.5, p.z]}
        />
      ))}
    </>
  );
}
