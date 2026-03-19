import { useGameStore } from "../store";
import { quizPacks } from "../questions";

export function StartScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const selectedPack = useGameStore((s) => s.selectedPack);
  const selectPack = useGameStore((s) => s.selectPack);

  return (
    <div className="overlay">
      <div className="overlay-content">
        <h1>Quiz Runner</h1>
        <p>Swipe or use arrow keys to switch lanes.<br />Run through the correct answer gate!</p>

        <div className="pack-select">
          {quizPacks.map((pack) => (
            <button
              key={pack.id}
              className={`pack-btn ${selectedPack === pack.id ? "pack-btn-active" : ""}`}
              onClick={() => selectPack(pack.id)}
            >
              {pack.name}
            </button>
          ))}
        </div>

        <button className="btn" onClick={startGame}>
          Play
        </button>
      </div>
    </div>
  );
}
