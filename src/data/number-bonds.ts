import type { PreparedQuestion } from "../question-types";

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface BondLevel {
  target: number;
  /** Which values of the smaller addend to use */
  addends: number[];
  /** Whether the ? can appear on the left side as well as the right */
  missingEitherSide: boolean;
}

const levels: BondLevel[] = [
  // KS1: Bonds to 10
  { target: 10, addends: [1, 2, 3, 4, 5, 6, 7, 8, 9], missingEitherSide: false },
  { target: 10, addends: [1, 2, 3, 4, 5, 6, 7, 8, 9], missingEitherSide: true },
  // KS1: Bonds to 20
  { target: 20, addends: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19], missingEitherSide: false },
  { target: 20, addends: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19], missingEitherSide: true },
  // KS2: Bonds to 50 (multiples of 5)
  { target: 50, addends: [5, 10, 15, 20, 25, 30, 35, 40, 45], missingEitherSide: true },
  // KS2: Bonds to 100 (multiples of 10)
  { target: 100, addends: [10, 20, 30, 40, 50, 60, 70, 80, 90], missingEitherSide: true },
  // KS2: Bonds to 100 (any)
  { target: 100, addends: [3, 12, 27, 34, 45, 56, 63, 78, 81, 95], missingEitherSide: true },
  // KS2: Bonds to 1000 (multiples of 100)
  { target: 1000, addends: [100, 200, 300, 400, 500, 600, 700, 800, 900], missingEitherSide: true },
];

function generateDistractors(correct: number, target: number, step: number): number[] {
  const distractors = new Set<number>();

  // Try offsets near the correct answer
  const offsets = shuffle([-2, -1, 1, 2, 3, -3].map((o) => o * step));
  for (const offset of offsets) {
    if (distractors.size >= 3) break;
    const d = correct + offset;
    if (d > 0 && d < target && d !== correct) {
      distractors.add(d);
    }
  }

  // Fill any remaining slots with random valid values
  let attempts = 0;
  while (distractors.size < 3 && attempts < 50) {
    const d = Math.floor(Math.random() * (target - 1)) + 1;
    if (d !== correct && !distractors.has(d)) {
      distractors.add(d);
    }
    attempts++;
  }

  return [...distractors];
}

function inferStep(addends: number[]): number {
  if (addends.length < 2) return 1;
  // Use the GCD of differences as a rough step size
  const sorted = [...addends].sort((a, b) => a - b);
  let minDiff = sorted[1] - sorted[0];
  for (let i = 2; i < sorted.length; i++) {
    minDiff = Math.min(minDiff, sorted[i] - sorted[i - 1]);
  }
  return Math.max(1, minDiff);
}

function generateLevelQuestions(level: BondLevel): PreparedQuestion[] {
  const { target, addends, missingEitherSide } = level;
  const step = inferStep(addends);
  const picked = shuffle(addends).slice(0, 9);

  return picked.map((a) => {
    const answer = target - a;
    const missingOnLeft = missingEitherSide && Math.random() < 0.4;

    const prompt = missingOnLeft
      ? `? + ${a} = ${target}`
      : `${a} + ? = ${target}`;

    const distractors = generateDistractors(answer, target, step);
    const allOptions = shuffle([String(answer), ...distractors.map(String)]);

    return {
      prompt,
      options: allOptions,
      correctLane: allOptions.indexOf(String(answer)),
    };
  });
}

export function prepareQuestions(): PreparedQuestion[] {
  return levels.flatMap(generateLevelQuestions);
}
