import { create } from "zustand";
import {
  INITIAL_SPEED,
  MAX_SPEED,
  SPEED_STREAK_BONUS,
  WRONG_LIMIT,
  ZONE_THRESHOLDS,
  DOUBLE_POINTS_QUESTIONS,
  LANE_COUNT,
} from "./constants";
import { prepareQuestions, quizPacks, type PreparedQuestion } from "./questions";

export type Phase = "start" | "playing" | "gameover";
export type Zone = "grass" | "desert" | "snow";
export type PowerUpType = "shield" | "magnet" | "doublePoints";

export interface GameState {
  phase: Phase;

  // Player
  lane: number;
  playerZ: number;
  speed: number;

  // Scoring
  score: number;
  streak: number;
  comboMultiplier: number;
  wrongCount: number;

  // Power-ups
  shieldActive: boolean;
  magnetActive: boolean;
  doublePointsRemaining: number;

  // Zone
  zone: Zone;

  // Questions
  selectedPack: string;
  questions: PreparedQuestion[];
  currentQuestionIndex: number;
  /** Z position of the next gate the player hasn't passed yet */
  nextGateZ: number;

  // Actions
  selectPack: (packId: string) => void;
  startGame: () => void;
  switchLane: (direction: "left" | "right") => void;
  setLane: (lane: number) => void;
  answerGate: (correct: boolean) => void;
  collectPowerUp: (type: PowerUpType) => void;
  tick: (delta: number) => void;
}

function comboFromStreak(streak: number): number {
  if (streak >= 10) return 4;
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

function zoneFromScore(score: number): Zone {
  if (score >= ZONE_THRESHOLDS.snow) return "snow";
  if (score >= ZONE_THRESHOLDS.desert) return "desert";
  return "grass";
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: "start",
  lane: 1,
  playerZ: 0,
  speed: INITIAL_SPEED,
  score: 0,
  streak: 0,
  comboMultiplier: 1,
  wrongCount: 0,
  shieldActive: false,
  magnetActive: false,
  doublePointsRemaining: 0,
  zone: "grass",
  selectedPack: quizPacks[0].id,
  questions: [],
  currentQuestionIndex: 0,
  nextGateZ: 0,

  selectPack: (packId) => set({ selectedPack: packId }),

  startGame: () => {
    const { selectedPack } = get();
    const questions = prepareQuestions(selectedPack);
    set({
      phase: "playing",
      lane: 1,
      playerZ: 0,
      speed: INITIAL_SPEED,
      score: 0,
      streak: 0,
      comboMultiplier: 1,
      wrongCount: 0,
      shieldActive: false,
      magnetActive: false,
      doublePointsRemaining: 0,
      zone: "grass",
      questions,
      currentQuestionIndex: 0,
      nextGateZ: 0,
    });
  },

  switchLane: (direction) => {
    const { lane } = get();
    const next =
      direction === "left"
        ? Math.max(0, lane - 1)
        : Math.min(LANE_COUNT - 1, lane + 1);
    set({ lane: next });
  },

  setLane: (lane: number) => {
    set({ lane: Math.max(0, Math.min(LANE_COUNT - 1, lane)) });
  },

  answerGate: (correct) => {
    const state = get();

    if (correct) {
      const pointsMultiplier =
        state.comboMultiplier * (state.doublePointsRemaining > 0 ? 2 : 1);
      const points = 100 * pointsMultiplier;
      const newStreak = state.streak + 1;
      const newScore = state.score + points;
      const dpRemaining =
        state.doublePointsRemaining > 0
          ? state.doublePointsRemaining - 1
          : 0;

      set({
        score: newScore,
        streak: newStreak,
        comboMultiplier: comboFromStreak(newStreak),
        wrongCount: 0,
        speed: Math.min(
          MAX_SPEED,
          INITIAL_SPEED + newStreak * SPEED_STREAK_BONUS,
        ),
        zone: zoneFromScore(newScore),
        doublePointsRemaining: dpRemaining,
        currentQuestionIndex: state.currentQuestionIndex + 1,
      });
    } else {
      if (state.shieldActive) {
        // Shield absorbs the wrong answer
        set({
          shieldActive: false,
          currentQuestionIndex: state.currentQuestionIndex + 1,
        });
        return;
      }

      const newWrongCount = state.wrongCount + 1;
      if (newWrongCount >= WRONG_LIMIT) {
        set({ phase: "gameover", wrongCount: newWrongCount });
      } else {
        set({
          streak: 0,
          comboMultiplier: 1,
          wrongCount: newWrongCount,
          speed: Math.max(INITIAL_SPEED, state.speed - 5),
          currentQuestionIndex: state.currentQuestionIndex + 1,
        });
      }
    }
  },

  collectPowerUp: (type) => {
    switch (type) {
      case "shield":
        set({ shieldActive: true });
        break;
      case "magnet":
        set({ magnetActive: true });
        break;
      case "doublePoints":
        set({ doublePointsRemaining: DOUBLE_POINTS_QUESTIONS });
        break;
    }
  },

  tick: (delta) => {
    const state = get();
    if (state.phase !== "playing") return;
    set({ playerZ: state.playerZ - state.speed * delta });
  },
}));
