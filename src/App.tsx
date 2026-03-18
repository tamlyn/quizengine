import { useGameStore } from "./store";
import { StartScreen } from "./components/StartScreen";
import { Game } from "./components/Game";
import { GameOverScreen } from "./components/GameOverScreen";

export default function App() {
  const phase = useGameStore((s) => s.phase);

  return (
    <>
      {phase === "start" && <StartScreen />}
      {phase === "playing" && <Game />}
      {phase === "gameover" && <GameOverScreen />}
    </>
  );
}
