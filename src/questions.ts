import { prepareQuestions as prepareFrenchQuestions } from "./data/french-vocab";
import { prepareQuestions as prepareNumberBondQuestions } from "./data/number-bonds";

export type { PreparedQuestion } from "./question-types";

export interface QuizPack {
  id: string;
  name: string;
  prepareQuestions: () => import("./question-types").PreparedQuestion[];
}

export const quizPacks: QuizPack[] = [
  { id: "french", name: "French Vocab", prepareQuestions: prepareFrenchQuestions },
  { id: "number-bonds", name: "Number Bonds", prepareQuestions: prepareNumberBondQuestions },
];

export function prepareQuestions(packId: string): import("./question-types").PreparedQuestion[] {
  const pack = quizPacks.find((p) => p.id === packId);
  if (!pack) throw new Error(`Unknown quiz pack: ${packId}`);
  return pack.prepareQuestions();
}
