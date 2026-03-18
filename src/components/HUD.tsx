import { useGameStore } from "../store";

export function HUD() {
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const comboMultiplier = useGameStore((s) => s.comboMultiplier);
  const questions = useGameStore((s) => s.questions);
  const currentQuestionIndex = useGameStore((s) => s.currentQuestionIndex);
  const shieldActive = useGameStore((s) => s.shieldActive);
  const doublePointsRemaining = useGameStore((s) => s.doublePointsRemaining);
  const wrongCount = useGameStore((s) => s.wrongCount);

  const question = questions[currentQuestionIndex % questions.length];

  return (
    <div className="hud">
      <div className="hud-question">{question?.prompt ?? ""}</div>

      <div className="hud-stats">
        <div className="hud-score">{score}</div>
        {streak > 1 && (
          <div className="hud-streak">
            {streak} streak {comboMultiplier > 1 && `(${comboMultiplier}x)`}
          </div>
        )}
      </div>

      <div className="hud-status">
        {wrongCount > 0 && (
          <div className="hud-lives">
            {"❤️".repeat(3 - wrongCount)}{"🖤".repeat(wrongCount)}
          </div>
        )}
        {shieldActive && <div className="hud-powerup">🛡️</div>}
        {doublePointsRemaining > 0 && (
          <div className="hud-powerup">2x ({doublePointsRemaining})</div>
        )}
      </div>
    </div>
  );
}
