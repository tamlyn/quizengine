import { useGameStore } from "../store";

export function StartScreen() {
  const startGame = useGameStore((s) => s.startGame);

  return (
    <div className="overlay">
      <div className="overlay-content">
        <h1>Quiz Runner</h1>
        <p>Swipe or use arrow keys to switch lanes.<br />Run through the correct answer gate!</p>
        <button className="btn" onClick={startGame}>
          Play
        </button>
      </div>
    </div>
  );
}
