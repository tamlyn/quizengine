import type { PreparedQuestion } from "../question-types";

export interface VocabEntry {
  french: string;
  english: string;
}

export type Direction = "fr-en" | "en-fr";

export interface VocabLevel {
  /** Words available in this level (indices into the vocab list) */
  wordIndices: number[];
  direction: Direction;
}

export const vocab: VocabEntry[] = [
  // Seasons
  { french: "L'automne", english: "autumn" },
  { french: "L'hiver", english: "winter" },
  { french: "Le printemps", english: "spring" },
  { french: "L'été", english: "summer" },
  // Weather
  { french: "Le ciel", english: "sky" },
  { french: "Le soleil", english: "sun" },
  { french: "La pluie", english: "rain" },
  { french: "Le nuage", english: "cloud" },
  { french: "L'orage", english: "storm" },
  { french: "Le vent", english: "wind" },
  { french: "La neige", english: "snow" },
  // House
  { french: "Le grenier", english: "attic" },
  { french: "La cuisine", english: "kitchen" },
  { french: "Le salon", english: "living room" },
  { french: "Le jardin", english: "garden" },
  { french: "La cheminée", english: "chimney" },
  { french: "La chambre", english: "bedroom" },
  { french: "La fenêtre", english: "window" },
  { french: "La salle de bains", english: "bathroom" },
  { french: "La porte", english: "door" },
  { french: "Le garage", english: "garage" },
  { french: "Le toit", english: "roof" },
  { french: "Le mur", english: "wall" },
];

const seasons = [0, 1, 2, 3];
const weather = [4, 5, 6, 7];
const weatherExtra = [8, 9, 10];
const allWeather = [...seasons, ...weather, ...weatherExtra];
const house1 = [12, 16, 14, 18]; // kitchen, bedroom, garden, bathroom
const house2 = [11, 13, 15, 17, 19, 20, 21, 22]; // attic, salon, chimney, window, door, garage, roof, wall
const allHouse = [...house1, ...house2];
const allWords = vocab.map((_, i) => i);

export const levels: VocabLevel[] = [
  { wordIndices: seasons, direction: "fr-en" },
  { wordIndices: seasons, direction: "en-fr" },
  { wordIndices: [...seasons, ...weather], direction: "fr-en" },
  { wordIndices: [...seasons, ...weather], direction: "en-fr" },
  { wordIndices: allWeather, direction: "fr-en" },
  { wordIndices: allWeather, direction: "en-fr" },
  { wordIndices: house1, direction: "fr-en" },
  { wordIndices: house1, direction: "en-fr" },
  { wordIndices: allHouse, direction: "fr-en" },
  { wordIndices: allHouse, direction: "en-fr" },
  { wordIndices: allWords, direction: "fr-en" },
  { wordIndices: allWords, direction: "en-fr" },
];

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
