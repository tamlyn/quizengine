import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Gate } from "./Gate";
import { useGameStore } from "../store";
import { laneX, GATE_SPACING } from "../constants";
import type { PreparedQuestion } from "../questions";

interface GateSetProps {
  question: PreparedQuestion;
  gateZ: number;
}

export function GateSet({ question, gateZ }: GateSetProps) {
  const passed = useRef(false);

  const magnetActive = useGameStore((s) => s.magnetActive);

  useFrame(() => {
    const state = useGameStore.getState();
    if (passed.current || state.phase !== "playing") return;

    if (state.playerZ <= gateZ && gateZ - state.playerZ < 2) {
      passed.current = true;

      const isCorrect = state.lane === question.correctLane;
      state.answerGate(isCorrect);

      if (state.magnetActive) {
        useGameStore.setState({ magnetActive: false });
      }
    }
  });

  return (
    <group position={[0, 0, gateZ]}>
      {question.options.map((option, i) => (
        <Gate
          key={i}
          position={[laneX(i), 0, 0]}
          label={option}
          isCorrect={i === question.correctLane}
          highlight={magnetActive && i === question.correctLane}
          onPassed={passed.current}
        />
      ))}
    </group>
  );
}

interface GateEntry {
  z: number;
  questionIndex: number;
}

export function GateManager() {
  const [gates, setGates] = useState<GateEntry[]>([]);
  const nextGateZ = useRef(-GATE_SPACING);
  const questions = useGameStore((s) => s.questions);

  useFrame(() => {
    const { playerZ } = useGameStore.getState();
    let changed = false;
    let current = gates;

    // Spawn gates ahead of the player
    while (nextGateZ.current > playerZ - GATE_SPACING * 4) {
      current = [
        ...current,
        { z: nextGateZ.current, questionIndex: current.length },
      ];
      nextGateZ.current -= GATE_SPACING;
      changed = true;
    }

    // Remove gates far behind the player (z > playerZ means behind in -Z movement)
    const filtered = current.filter((g) => g.z < playerZ + GATE_SPACING);
    if (filtered.length !== current.length) {
      current = filtered;
      changed = true;
    }

    if (changed) setGates(current);
  });

  return (
    <>
      {gates.map((gate) => {
        const qIdx = gate.questionIndex % questions.length;
        const q = questions[qIdx];
        if (!q) return null;
        return <GateSet key={gate.z} question={q} gateZ={gate.z} />;
      })}
    </>
  );
}
