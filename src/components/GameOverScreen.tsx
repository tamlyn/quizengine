import { useGameStore } from "../store";

export function GameOverScreen() {
  const score = useGameStore((s) => s.score);
  const startGame = useGameStore((s) => s.startGame);

  return (
    <div className="overlay">
      <div className="overlay-content">
        <h1>Game Over</h1>
        <p className="final-score">{score}</p>
        <button className="btn" onClick={startGame}>
          Play Again
        </button>
      </div>
    </div>
  );
}
