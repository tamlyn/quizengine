import { describe, it, expect } from "vitest";
import { prepareQuestions } from "./questions";
import { vocab, levels } from "./data/french-vocab";

describe("prepareQuestions", () => {
  const questions = prepareQuestions("french");

  it("generates questions for all levels", () => {
    const expectedCount = levels.reduce(
      (sum, l) => sum + l.wordIndices.length,
      0,
    );
    expect(questions).toHaveLength(expectedCount);
  });

  it("each question has exactly 4 options", () => {
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
    }
  });

  it("correctLane always points to a valid option", () => {
    for (const q of questions) {
      expect(q.correctLane).toBeGreaterThanOrEqual(0);
      expect(q.correctLane).toBeLessThan(4);
    }
  });

  it("all options are unique within a question", () => {
    for (const q of questions) {
      const unique = new Set(q.options);
      expect(unique.size).toBe(4);
    }
  });

  it("first level questions use seasons vocabulary", () => {
    const seasonWords = [0, 1, 2, 3].map((i) => vocab[i]);
    const firstLevelSize = levels[0].wordIndices.length;
    const firstLevel = questions.slice(0, firstLevelSize);

    // First level is fr-en, so prompts should be French season words
    const frenchSeasons = seasonWords.map((w) => w.french);
    for (const q of firstLevel) {
      expect(frenchSeasons).toContain(q.prompt);
    }
  });

  it("second level reverses direction to en-fr", () => {
    const firstLevelSize = levels[0].wordIndices.length;
    const secondLevelSize = levels[1].wordIndices.length;
    const secondLevel = questions.slice(
      firstLevelSize,
      firstLevelSize + secondLevelSize,
    );

    // Second level is en-fr, so prompts should be English season words
    const englishSeasons = ["autumn", "winter", "spring", "summer"];
    for (const q of secondLevel) {
      expect(englishSeasons).toContain(q.prompt);
    }
  });
});
