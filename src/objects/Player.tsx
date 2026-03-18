import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh, Camera } from "three";
import { MathUtils } from "three";
import { useGameStore } from "../store";
import { laneX } from "../constants";

export function Player() {
  const meshRef = useRef<Mesh>(null);
  const bobPhase = useRef(0);

  useFrame((state, delta) => {
    const { lane, playerZ, phase, speed } = useGameStore.getState();
    if (!meshRef.current || phase !== "playing") return;

    const targetX = laneX(lane);
    meshRef.current.position.x = MathUtils.lerp(
      meshRef.current.position.x,
      targetX,
      10 * delta,
    );
    meshRef.current.position.z = playerZ;

    // Running bob animation
    bobPhase.current += delta * speed * 0.5;
    meshRef.current.position.y = 0.6 + Math.abs(Math.sin(bobPhase.current)) * 0.2;

    updateCamera(state.camera, playerZ);
  });

  return (
    <mesh ref={meshRef} position={[laneX(1), 0.6, 0]}>
      <capsuleGeometry args={[0.3, 0.6, 8, 16]} />
      <meshStandardMaterial color="#3498db" />
    </mesh>
  );
}

function updateCamera(camera: Camera, playerZ: number) {
  camera.position.set(0, 8, playerZ + 15);
  camera.lookAt(0, 0, playerZ - 10);
}
