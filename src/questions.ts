import rawQuestions from "./data/questions.json";

export interface Question {
  question: string;
  correct: string;
  wrong: string[];
}

export interface PreparedQuestion {
  prompt: string;
  /** Options laid out across lanes 0-3, with correctLane indicating which is right */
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

export function prepareQuestions(questions: Question[] = rawQuestions): PreparedQuestion[] {
  const shuffled = shuffle(questions);
  return shuffled.map((q) => {
    const allOptions = shuffle([q.correct, ...q.wrong]);
    return {
      prompt: q.question,
      options: allOptions,
      correctLane: allOptions.indexOf(q.correct),
    };
  });
}
