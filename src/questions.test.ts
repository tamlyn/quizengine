import { describe, it, expect } from "vitest";
import { prepareQuestions } from "./questions";

const SAMPLE_QUESTIONS = [
  { question: "Q1?", correct: "A", wrong: ["B", "C", "D"] },
  { question: "Q2?", correct: "X", wrong: ["Y", "Z", "W"] },
];

describe("prepareQuestions", () => {
  it("returns the same number of questions", () => {
    const result = prepareQuestions(SAMPLE_QUESTIONS);
    expect(result).toHaveLength(2);
  });

  it("each prepared question has 4 options", () => {
    const result = prepareQuestions(SAMPLE_QUESTIONS);
    for (const q of result) {
      expect(q.options).toHaveLength(4);
    }
  });

  it("correctLane points to the correct answer", () => {
    const result = prepareQuestions(SAMPLE_QUESTIONS);
    for (const q of result) {
      // The correct answer should be one of the original correct values
      expect(["A", "X"]).toContain(q.options[q.correctLane]);
    }
  });

  it("includes all options from the original question", () => {
    const result = prepareQuestions([SAMPLE_QUESTIONS[0]]);
    const q = result[0];
    expect(q.options.sort()).toEqual(["A", "B", "C", "D"]);
  });
});
