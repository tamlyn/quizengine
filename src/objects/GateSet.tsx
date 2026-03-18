import { useRef } from "react";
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

    // Player crosses this gate set
    if (state.playerZ <= gateZ && gateZ - state.playerZ < 2) {
      passed.current = true;

      const isCorrect = state.lane === question.correctLane;
      state.answerGate(isCorrect);

      // Consume magnet after use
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

/**
 * Manages a scrolling set of gate groups.
 * Generates gates ahead of the player and removes those far behind.
 */
export function GateManager() {
  const gatesRef = useRef<{ z: number; questionIndex: number }[]>([]);
  const nextGateZ = useRef(-GATE_SPACING);

  // Subscribe to question changes to trigger re-render when index advances
  useGameStore((s) => s.currentQuestionIndex);
  const questions = useGameStore((s) => s.questions);
  const playerZ = useGameStore((s) => s.playerZ);

  // Ensure we always have gates ahead
  while (nextGateZ.current > playerZ - GATE_SPACING * 4) {
    gatesRef.current.push({
      z: nextGateZ.current,
      questionIndex: gatesRef.current.length,
    });
    nextGateZ.current -= GATE_SPACING;
  }

  // Remove gates far behind
  gatesRef.current = gatesRef.current.filter(
    (g) => g.z > playerZ - GATE_SPACING,
  );

  return (
    <>
      {gatesRef.current.map((gate) => {
        const qIdx = gate.questionIndex % questions.length;
        const q = questions[qIdx];
        if (!q) return null;
        return (
          <GateSet
            key={gate.z}
            question={q}
            gateZ={gate.z}
          />
        );
      })}
    </>
  );
}
