import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Gate, GATE_HEIGHT, FILL_WIDTH, FILL_HEIGHT } from "./Gate";
import { GateBreak } from "./GateBreak";
import { ScoreParticles } from "./ScoreParticles";
import { useGameStore } from "../store";
import { laneX, GATE_SPACING } from "../constants";
import type { PreparedQuestion } from "../questions";

interface GateSetProps {
  question: PreparedQuestion;
  gateZ: number;
  questionIndex: number;
}

export function GateSet({ question, gateZ, questionIndex }: GateSetProps) {
  const passed = useRef(false);
  const passedLane = useRef(0);
  const passedCorrect = useRef(false);
  const pointsEarned = useRef(0);
  const [, forceRender] = useState(0);

  const magnetActive = useGameStore((s) => s.magnetActive);
  const currentQuestionIndex = useGameStore((s) => s.currentQuestionIndex);
  const isNextGate = questionIndex === currentQuestionIndex;

  useFrame(() => {
    const state = useGameStore.getState();
    if (passed.current || state.phase !== "playing") return;

    if (state.playerZ <= gateZ && gateZ - state.playerZ < 2) {
      const isCorrect = state.lane === question.correctLane;

      // Compute points before answerGate modifies state
      if (isCorrect) {
        const multiplier =
          state.comboMultiplier * (state.doublePointsRemaining > 0 ? 2 : 1);
        pointsEarned.current = 100 * multiplier;
      }

      passedLane.current = state.lane;
      passedCorrect.current = isCorrect;
      passed.current = true;

      state.answerGate(isCorrect);

      if (state.magnetActive) {
        useGameStore.setState({ magnetActive: false });
      }

      forceRender((v) => v + 1);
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
          highlight={magnetActive && isNextGate && i === question.correctLane}
          onPassed={passed.current}
          shattered={passed.current && i === passedLane.current}
        />
      ))}

      {/* Gate break animation for the lane the player passed through */}
      {passed.current && (
        <GateBreak
          position={[laneX(passedLane.current), GATE_HEIGHT / 2, 0.02]}
          color={passedCorrect.current ? "#2ecc71" : "#e74c3c"}
          fillWidth={FILL_WIDTH}
          fillHeight={FILL_HEIGHT}
        />
      )}

      {/* Score fly-up on correct answer */}
      {passed.current && passedCorrect.current && (
        <ScoreParticles
          position={[laneX(passedLane.current), GATE_HEIGHT / 2, 0.2]}
          points={pointsEarned.current}
        />
      )}
    </group>
  );
}

interface GateEntry {
  z: number;
  questionIndex: number;
}

export function GateManager() {
  const gatesRef = useRef<GateEntry[]>([]);
  const nextGateZ = useRef(-GATE_SPACING);
  const nextQuestionIndex = useRef(0);
  const [, forceRender] = useState(0);

  const questions = useGameStore((s) => s.questions);
  const phase = useGameStore((s) => s.phase);

  useEffect(() => {
    if (phase === "playing") {
      gatesRef.current = [];
      nextGateZ.current = -GATE_SPACING;
      nextQuestionIndex.current = 0;
    }
  }, [phase]);

  useFrame(() => {
    const { playerZ, phase: p } = useGameStore.getState();
    if (p !== "playing") return;

    let changed = false;

    while (nextGateZ.current > playerZ - GATE_SPACING * 4) {
      gatesRef.current.push({
        z: nextGateZ.current,
        questionIndex: nextQuestionIndex.current++,
      });
      nextGateZ.current -= GATE_SPACING;
      changed = true;
    }

    const before = gatesRef.current.length;
    gatesRef.current = gatesRef.current.filter(
      (g) => g.z < playerZ + GATE_SPACING,
    );
    if (gatesRef.current.length !== before) changed = true;

    if (changed) forceRender((v) => v + 1);
  });

  return (
    <>
      {gatesRef.current.map((gate) => {
        const qIdx = gate.questionIndex % questions.length;
        const q = questions[qIdx];
        if (!q) return null;
        return <GateSet key={gate.z} question={q} gateZ={gate.z} questionIndex={gate.questionIndex} />;
      })}
    </>
  );
}
