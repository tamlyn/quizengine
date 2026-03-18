import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import {
  SEGMENT_LENGTH,
  SEGMENT_COUNT,
  TRACK_WIDTH,
  ZONE_COLOURS,
} from "../constants";
import { useGameStore } from "../store";

export function Track() {
  const segmentRefs = useRef<(Mesh | null)[]>([]);
  const segmentPositions = useRef<number[]>(
    Array.from({ length: SEGMENT_COUNT }, (_, i) => -i * SEGMENT_LENGTH),
  );

  const zone = useGameStore((s) => s.zone);
  const colour = ZONE_COLOURS[zone].ground;

  useFrame(() => {
    const { playerZ } = useGameStore.getState();
    const positions = segmentPositions.current;

    for (let i = 0; i < positions.length; i++) {
      // If segment is far behind the player, teleport it to the front
      if (positions[i] > playerZ + SEGMENT_LENGTH) {
        const frontmost = Math.min(...positions);
        positions[i] = frontmost - SEGMENT_LENGTH;
      }

      const mesh = segmentRefs.current[i];
      if (mesh) {
        mesh.position.z = positions[i];
      }
    }
  });

  const indices = useMemo(
    () => Array.from({ length: SEGMENT_COUNT }, (_, i) => i),
    [],
  );

  return (
    <group>
      {indices.map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            segmentRefs.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, -i * SEGMENT_LENGTH]}
        >
          <planeGeometry args={[TRACK_WIDTH + 4, SEGMENT_LENGTH]} />
          <meshStandardMaterial color={colour} />
        </mesh>
      ))}
    </group>
  );
}
