import {
  vocab,
  levels,
  type VocabEntry,
  type VocabLevel,
  type Direction,
} from "./data/french-vocab";

export interface PreparedQuestion {
  prompt: string;
  options: string[];
  correctLane: number;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickDistractors(
  pool: VocabEntry[],
  correct: VocabEntry,
  direction: Direction,
  count: number,
): string[] {
  const answerSide = direction === "fr-en" ? "english" : "french";
  const others = pool.filter((w) => w !== correct);
  const shuffled = shuffle(others);
  return shuffled.slice(0, count).map((w) => w[answerSide]);
}

function generateLevelQuestions(level: VocabLevel): PreparedQuestion[] {
  const words = level.wordIndices.map((i) => vocab[i]);
  const promptSide = level.direction === "fr-en" ? "french" : "english";
  const answerSide = level.direction === "fr-en" ? "english" : "french";

  // Each word appears once per level, shuffled
  return shuffle(words).map((word) => {
    const correctAnswer = word[answerSide];
    const distractors = pickDistractors(words, word, level.direction, 3);
    const allOptions = shuffle([correctAnswer, ...distractors]);

    return {
      prompt: word[promptSide],
      options: allOptions,
      correctLane: allOptions.indexOf(correctAnswer),
    };
  });
}

export function prepareQuestions(): PreparedQuestion[] {
  return levels.flatMap(generateLevelQuestions);
}
