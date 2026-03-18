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

export function Gate({ position, label, isCorrect, highlight, onPassed }: GateProps) {
  const groupRef = useRef<Group>(null);
  const [flashColour, setFlashColour] = useState<string | null>(null);

  useFrame(() => {
    if (onPassed && flashColour === null) {
      setFlashColour(isCorrect ? "#2ecc71" : "#e74c3c");
      setTimeout(() => setFlashColour(null), 400);
    }
  });

  const baseColour = highlight
    ? "#f1c40f"
    : flashColour ?? "rgba(255,255,255,0.15)";

  const gateHeight = 3.5;
  const gateWidth = LANE_WIDTH - 0.2;
  const pillarWidth = 0.15;

  return (
    <group ref={groupRef} position={position}>
      {/* Left pillar */}
      <mesh position={[-gateWidth / 2, gateHeight / 2, 0]}>
        <boxGeometry args={[pillarWidth, gateHeight, 0.15]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      {/* Right pillar */}
      <mesh position={[gateWidth / 2, gateHeight / 2, 0]}>
        <boxGeometry args={[pillarWidth, gateHeight, 0.15]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      {/* Top bar */}
      <mesh position={[0, gateHeight, 0]}>
        <boxGeometry args={[gateWidth + pillarWidth, 0.2, 0.15]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      {/* Gate fill */}
      <mesh position={[0, gateHeight / 2, 0.01]}>
        <planeGeometry args={[gateWidth - pillarWidth, gateHeight - 0.2]} />
        <meshStandardMaterial
          color={baseColour}
          transparent
          opacity={0.4}
        />
      </mesh>
      {/* Answer text */}
      <Text
        position={[0, gateHeight / 2, 0.1]}
        fontSize={0.5}
        maxWidth={gateWidth - 0.5}
        textAlign="center"
        anchorY="middle"
        color="white"
        outlineWidth={0.02}
        outlineColor="black"
      >
        {label}
      </Text>
    </group>
  );
}
