import { useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Player } from "../objects/Player";
import { Track } from "../objects/Track";
import { GateManager } from "../objects/GateSet";
import { PowerUpManager } from "../objects/PowerUp";
import { Environment } from "../objects/Environment";
import { useGameStore } from "../store";
import { useSwipe, useKeyboard } from "../hooks/useSwipe";
import { HUD } from "./HUD";
import { LANE_COUNT, LANE_WIDTH, laneX } from "../constants";

function GameLoop() {
  useFrame((_, delta) => {
    useGameStore.getState().tick(delta);
  });
  return null;
}

function LaneIndicators() {
  return (
    <group>
      {Array.from({ length: LANE_COUNT + 1 }, (_, i) => {
        const x = laneX(0) - LANE_WIDTH / 2 + i * LANE_WIDTH;
        return (
          <mesh
            key={i}
            position={[x, 0.01, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.05, 2000]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Game() {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useSwipe(canvasEl);
  useKeyboard();

  const setRef = useCallback((el: HTMLCanvasElement | null) => {
    setCanvasEl(el);
  }, []);

  return (
    <>
      <Canvas
        ref={setRef}
        style={{
          position: "fixed",
          inset: 0,
          touchAction: "none",
          userSelect: "none",
        }}
        camera={{ fov: 60, near: 0.1, far: 200 }}
      >
        <GameLoop />
        <Environment />
        <Track />
        <LaneIndicators />
        <Player />
        <GateManager />
        <PowerUpManager />
      </Canvas>
      <HUD />
    </>
  );
}
