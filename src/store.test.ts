import { describe, it, expect, beforeEach } from "vitest";
import { useGameStore } from "./store";

function getState() {
  return useGameStore.getState();
}

beforeEach(() => {
  // Reset to initial state
  useGameStore.setState({
    phase: "start",
    lane: 1,
    playerZ: 0,
    speed: 10,
    score: 0,
    streak: 0,
    comboMultiplier: 1,
    wrongCount: 0,
    shieldActive: false,
    magnetActive: false,
    doublePointsRemaining: 0,
    zone: "grass",
    questions: [],
    currentQuestionIndex: 0,
    nextGateZ: 0,
  });
});

describe("startGame", () => {
  it("sets phase to playing and prepares questions", () => {
    getState().startGame();
    const s = getState();
    expect(s.phase).toBe("playing");
    expect(s.questions.length).toBeGreaterThan(0);
    expect(s.playerZ).toBe(0);
    expect(s.score).toBe(0);
  });
});

describe("switchLane", () => {
  it("moves right", () => {
    getState().startGame();
    useGameStore.setState({ lane: 1 });
    getState().switchLane("right");
    expect(getState().lane).toBe(2);
  });

  it("moves left", () => {
    getState().startGame();
    useGameStore.setState({ lane: 2 });
    getState().switchLane("left");
    expect(getState().lane).toBe(1);
  });

  it("clamps at left edge", () => {
    useGameStore.setState({ lane: 0 });
    getState().switchLane("left");
    expect(getState().lane).toBe(0);
  });

  it("clamps at right edge", () => {
    useGameStore.setState({ lane: 3 });
    getState().switchLane("right");
    expect(getState().lane).toBe(3);
  });
});

describe("answerGate", () => {
  it("awards 100 points for a correct answer", () => {
    getState().startGame();
    getState().answerGate(true);
    expect(getState().score).toBe(100);
    expect(getState().streak).toBe(1);
  });

  it("increases combo multiplier at streak thresholds", () => {
    getState().startGame();
    for (let i = 0; i < 3; i++) getState().answerGate(true);
    expect(getState().comboMultiplier).toBe(2);

    for (let i = 0; i < 2; i++) getState().answerGate(true);
    expect(getState().comboMultiplier).toBe(3);
  });

  it("resets streak on wrong answer", () => {
    getState().startGame();
    getState().answerGate(true);
    getState().answerGate(true);
    getState().answerGate(false);
    expect(getState().streak).toBe(0);
    expect(getState().wrongCount).toBe(1);
  });

  it("ends game after 3 consecutive wrong answers", () => {
    getState().startGame();
    getState().answerGate(false);
    getState().answerGate(false);
    getState().answerGate(false);
    expect(getState().phase).toBe("gameover");
  });

  it("resets wrongCount on correct answer", () => {
    getState().startGame();
    getState().answerGate(false);
    getState().answerGate(true);
    expect(getState().wrongCount).toBe(0);
  });

  it("shield absorbs a wrong answer", () => {
    getState().startGame();
    useGameStore.setState({ shieldActive: true });
    getState().answerGate(false);
    expect(getState().shieldActive).toBe(false);
    expect(getState().wrongCount).toBe(0);
    expect(getState().streak).toBe(0);
  });

  it("double points applies 2x multiplier", () => {
    getState().startGame();
    useGameStore.setState({ doublePointsRemaining: 3 });
    getState().answerGate(true);
    expect(getState().score).toBe(200);
    expect(getState().doublePointsRemaining).toBe(2);
  });

  it("changes zone at score thresholds", () => {
    getState().startGame();
    useGameStore.setState({ score: 490, streak: 0 });
    getState().answerGate(true);
    expect(getState().zone).toBe("desert");
  });
});

describe("collectPowerUp", () => {
  it("activates shield", () => {
    getState().collectPowerUp("shield");
    expect(getState().shieldActive).toBe(true);
  });

  it("activates magnet", () => {
    getState().collectPowerUp("magnet");
    expect(getState().magnetActive).toBe(true);
  });

  it("activates double points with 5 remaining", () => {
    getState().collectPowerUp("doublePoints");
    expect(getState().doublePointsRemaining).toBe(5);
  });
});

describe("tick", () => {
  it("advances playerZ when playing", () => {
    getState().startGame();
    getState().tick(0.1);
    expect(getState().playerZ).toBeLessThan(0);
  });

  it("does nothing when not playing", () => {
    getState().tick(0.1);
    expect(getState().playerZ).toBe(0);
  });
});
