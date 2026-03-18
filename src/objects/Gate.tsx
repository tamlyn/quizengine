import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import type { Group } from "three";
import { LANE_WIDTH } from "../constants";

interface GateProps {
  position: [number, number, number];
  label: string;
  isCorrect: boolean;
  highlight: boolean;
  onPassed: boolean;
}

export function Gate({
  position,
  label,
  isCorrect,
  highlight,
  onPassed,
}: GateProps) {
  const groupRef = useRef<Group>(null);
  const [flashColour, setFlashColour] = useState<string | null>(null);

  useFrame(() => {
    if (onPassed && flashColour === null) {
      setFlashColour(isCorrect ? "#2ecc71" : "#e74c3c");
      setTimeout(() => setFlashColour(null), 400);
    }
  });

  const gateHeight = 4;
  const gateWidth = LANE_WIDTH - 0.3;
  const pillarWidth = 0.15;

  const fillColour = flashColour ?? (highlight ? "#f1c40f" : "#2c3e50");
  const fillOpacity = flashColour ? 0.8 : highlight ? 0.7 : 0.55;

  return (
    <group ref={groupRef} position={position}>
      {/* Left pillar */}
      <mesh position={[-gateWidth / 2, gateHeight / 2, 0]}>
        <boxGeometry args={[pillarWidth, gateHeight, 0.2]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      {/* Right pillar */}
      <mesh position={[gateWidth / 2, gateHeight / 2, 0]}>
        <boxGeometry args={[pillarWidth, gateHeight, 0.2]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      {/* Top bar */}
      <mesh position={[0, gateHeight, 0]}>
        <boxGeometry args={[gateWidth + pillarWidth, 0.25, 0.2]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      {/* Gate fill */}
      <mesh position={[0, gateHeight / 2, 0.02]}>
        <planeGeometry args={[gateWidth - pillarWidth, gateHeight - 0.25]} />
        <meshStandardMaterial
          color={fillColour}
          transparent
          opacity={fillOpacity}
        />
      </mesh>
      {/* Answer text */}
      <Text
        position={[0, gateHeight / 2, 0.12]}
        fontSize={0.55}
        maxWidth={gateWidth - 0.4}
        textAlign="center"
        anchorY="middle"
        color="white"
        outlineWidth={0.03}
        outlineColor="black"
        font={undefined}
      >
        {label}
      </Text>
    </group>
  );
}
