import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color } from "three";
import { useGameStore, type Zone } from "../store";
import { ZONE_COLOURS, SEGMENT_LENGTH, TRACK_WIDTH } from "../constants";

interface DecorationProps {
  zone: Zone;
  segmentZ: number;
}

function Decorations({ zone, segmentZ }: DecorationProps) {
  // Generate deterministic decorations based on segment position
  const items = useMemo(() => {
    const seed = Math.abs(segmentZ * 137);
    const count = 6;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (TRACK_WIDTH / 2 + 2 + ((seed + i * 7) % 5));
      const z = segmentZ - ((seed + i * 13) % SEGMENT_LENGTH);
      const scale = 0.5 + ((seed + i * 3) % 10) / 10;
      return { x, z, scale, key: `${segmentZ}-${i}` };
    });
  }, [segmentZ]);

  if (zone === "grass") {
    return (
      <>
        {items.map((item) => (
          <group key={item.key} position={[item.x, 0, item.z]}>
            {/* Tree trunk */}
            <mesh position={[0, item.scale, 0]}>
              <cylinderGeometry args={[0.1, 0.15, item.scale * 2, 6]} />
              <meshStandardMaterial color="#8B4513" />
            </mesh>
            {/* Tree top */}
            <mesh position={[0, item.scale * 2 + 0.5, 0]}>
              <coneGeometry args={[0.8 * item.scale, 1.5 * item.scale, 6]} />
              <meshStandardMaterial color="#2d6a1e" />
            </mesh>
          </group>
        ))}
      </>
    );
  }

  if (zone === "desert") {
    return (
      <>
        {items.map((item) => (
          <group key={item.key} position={[item.x, 0, item.z]}>
            {/* Cactus */}
            <mesh position={[0, item.scale, 0]}>
              <cylinderGeometry args={[0.15, 0.15, item.scale * 2, 8]} />
              <meshStandardMaterial color="#2d5016" />
            </mesh>
            <mesh position={[0.3, item.scale * 1.2, 0]} rotation={[0, 0, Math.PI / 4]}>
              <cylinderGeometry args={[0.08, 0.08, 0.5, 6]} />
              <meshStandardMaterial color="#2d5016" />
            </mesh>
          </group>
        ))}
      </>
    );
  }

  // Snow
  return (
    <>
      {items.map((item) => (
        <group key={item.key} position={[item.x, 0, item.z]}>
          {/* Snow-covered rock */}
          <mesh position={[0, item.scale * 0.4, 0]}>
            <dodecahedronGeometry args={[item.scale * 0.6, 0]} />
            <meshStandardMaterial color="#a0a0a0" />
          </mesh>
          <mesh position={[0, item.scale * 0.7, 0]}>
            <sphereGeometry args={[item.scale * 0.4, 8, 6]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function Environment() {
  const zone = useGameStore((s) => s.zone);
  const playerZ = useGameStore((s) => s.playerZ);
  const { scene } = useThree();
  const targetColour = useRef(new Color(ZONE_COLOURS[zone].sky));
  const currentColour = useRef(new Color(ZONE_COLOURS[zone].sky));

  useFrame((_, delta) => {
    const z = useGameStore.getState().zone;
    targetColour.current.set(ZONE_COLOURS[z].sky);
    currentColour.current.lerp(targetColour.current, 2 * delta);
    // eslint-disable-next-line react-hooks/immutability -- imperative scene update in R3F useFrame
    scene.background = currentColour.current;
  });

  // Generate decoration segments around the player
  const segmentCount = 5;
  const baseZ = Math.round(playerZ / SEGMENT_LENGTH) * SEGMENT_LENGTH;
  const segments = Array.from(
    { length: segmentCount },
    (_, i) => baseZ + SEGMENT_LENGTH - i * SEGMENT_LENGTH,
  );

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={0.8} />
      <fog attach="fog" args={[ZONE_COLOURS[zone].fog, 30, 150]} />
      {segments.map((z) => (
        <Decorations key={z} zone={zone} segmentZ={z} />
      ))}
    </>
  );
}
