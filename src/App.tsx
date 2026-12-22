import { useCallback } from "react";
import { getTopTenScores } from "./api/scores";
import { Board } from "./components/Board/Board";
import { ErrorMessage } from "./components/ErrorMessage/ErrorMessage";
import { GameModeSelector } from "./components/GameModeSelector/GameModeSelector";
import { HighScores } from "./components/HighScores/HighScores";
import { ResetButton } from "./components/ResetButton/ResetButton";
import { Result } from "./components/Result/Result";
import { SizeSelector } from "./components/SizeSelector/SizeSelector";
import { Spinner } from "./components/Spinner/Spinner";
import { Stats } from "./components/Stats/Stats";
import { GAME_MODES } from "./constants/gameModes";
import { useMemoryGame } from "./game/useMemoryGame";
import { useAsync } from "./hooks/useAsync";
import styles from "./App.module.css";

function App() {
  const game = useMemoryGame();
  const { state } = game;
  const highScores = useAsync(getTopTenScores);
  const { reset: resetGame } = game;
  const { reload: reloadHighScores } = highScores;

  const startOver = useCallback(() => {
    resetGame();
    reloadHighScores();
  }, [resetGame, reloadHighScores]);

  const renderScreen = () => {
    switch (state.phase) {
      case "selectMode":
        if (highScores.isLoading) return <Spinner />;
        return (
          <div className={styles.screen}>
            <GameModeSelector onSelect={game.selectMode} />
            {highScores.data ? (
              <HighScores scores={highScores.data} />
            ) : (
              <ErrorMessage
                message={`Couldn't load high scores: ${highScores.error}`}
                onRetry={reloadHighScores}
              />
            )}
          </div>
        );

      case "selectSize":
        return (
          <div className={styles.screen}>
            <SizeSelector onSelect={game.selectSize} />
          </div>
        );

      case "loading":
        return state.loadError ? (
          <div className={styles.screen}>
            <ResetButton onClick={startOver} />
            <ErrorMessage
              message={`Couldn't load the cards: ${state.loadError}`}
              onRetry={game.retryLoad}
            />
          </div>
        ) : (
          <Spinner />
        );

      case "playing":
      case "finishing":
        if (state.mode === null || state.size === null) return null;
        return (
          <div className={styles.screen}>
            <ResetButton onClick={startOver} />
            <Board
              cards={state.cards}
              size={state.size}
              mode={state.mode}
              celebrated={state.celebrated}
              onFlip={game.flip}
            />
            {state.mode === GAME_MODES.standard && (
              <Stats attempts={state.attempts} seconds={state.seconds} />
            )}
          </div>
        );

      case "completed":
        if (state.size === null) return null;
        return (
          <div className={styles.postGame}>
            <ResetButton onClick={startOver} />
            <Result
              seconds={state.seconds}
              attempts={state.attempts}
              boardSize={state.size}
              onSaved={startOver}
            />
          </div>
        );
    }
  };

  return <div className={styles.app}>{renderScreen()}</div>;
}

export default App;
