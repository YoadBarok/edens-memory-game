import { useCallback, useEffect, useState } from "react";
import { getTopTenScores } from "./api/scores";
import { Board } from "./components/Board/Board";
import {
  CardSetPicker,
  type CardSet,
} from "./components/CardSetPicker/CardSetPicker";
import { Confetti } from "./components/Confetti/Confetti";
import { ErrorMessage } from "./components/ErrorMessage/ErrorMessage";
import { FamilyPhotosPanel } from "./components/FamilyPhotosPanel/FamilyPhotosPanel";
import { GameModeSelector } from "./components/GameModeSelector/GameModeSelector";
import { HighScores } from "./components/HighScores/HighScores";
import { OwnerPage } from "./components/OwnerPage/OwnerPage";
import { PhotoManager } from "./components/PhotoManager/PhotoManager";
import { ResetButton } from "./components/ResetButton/ResetButton";
import { Result } from "./components/Result/Result";
import { SizeSelector } from "./components/SizeSelector/SizeSelector";
import { Spinner } from "./components/Spinner/Spinner";
import { Stats } from "./components/Stats/Stats";
import { TurnBar } from "./components/TurnBar/TurnBar";
import { TwoPlayerResult } from "./components/TwoPlayerResult/TwoPlayerResult";
import { GAME_MODES } from "./constants/gameModes";
import { useMemoryGame } from "./game/useMemoryGame";
import { useAsync } from "./hooks/useAsync";
import { useInstallPrompt } from "./hooks/useInstallPrompt";
import { useFamilyPhotos } from "./photos/useFamilyPhotos";
import shared from "./styles/shared.module.css";
import styles from "./App.module.css";

type Page = "game" | "photos" | "families";

const pageFromHash = (): Page => {
  if (window.location.hash === "#/photos") return "photos";
  if (window.location.hash === "#/families") return "families";
  return "game";
};

/** #/photos is a family's photo manager, #/families the owner page. */
const usePage = () => {
  const [page, setPage] = useState(pageFromHash);
  useEffect(() => {
    const update = () => setPage(pageFromHash());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return page;
};

function App() {
  const familyPhotos = useFamilyPhotos();
  const [cardSet, setCardSet] = useState<CardSet>("emoji");
  const photosReady = familyPhotos.status === "ready";
  const game = useMemoryGame({
    photos: photosReady && cardSet === "family" ? familyPhotos.photos : [],
  });
  const page = usePage();
  const { state, reset: resetGame } = game;
  const highScores = useAsync(getTopTenScores);
  const { canInstall, install } = useInstallPrompt();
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
          <>
            <GameModeSelector onSelect={game.selectMode} />
            {highScores.data ? (
              <HighScores scores={highScores.data} />
            ) : (
              <ErrorMessage
                message={`Couldn't load high scores: ${highScores.error}`}
                onRetry={reloadHighScores}
              />
            )}
            <FamilyPhotosPanel
              photos={familyPhotos}
              onUnlock={familyPhotos.unlock}
              onLock={familyPhotos.lock}
            />
            {canInstall && (
              <button type="button" className={shared.pill} onClick={install}>
                📲 Install the app
              </button>
            )}
          </>
        );

      case "selectSize":
        return (
          <>
            {photosReady && (
              <CardSetPicker value={cardSet} onChange={setCardSet} />
            )}
            <SizeSelector onSelect={game.selectSize} />
          </>
        );

      case "loading":
        return state.loadError ? (
          <ErrorMessage
            message={`Couldn't load the cards: ${state.loadError}`}
            onRetry={game.retryLoad}
          />
        ) : (
          <Spinner />
        );

      case "playing":
      case "finishing":
        if (state.mode === null || state.size === null) return null;
        return (
          <>
            {state.mode === GAME_MODES.standard && (
              <Stats attempts={state.attempts} seconds={state.seconds} />
            )}
            {state.mode === GAME_MODES.twoPlayer && (
              <TurnBar
                currentPlayer={state.currentPlayer}
                pairsFound={state.pairsFound}
              />
            )}
            {state.mode === GAME_MODES.edenMode && (
              <p className={shared.badge}>✨ Tap any card to peek!</p>
            )}
            <Board
              cards={state.cards}
              size={state.size}
              mode={state.mode}
              mismatchedIds={state.locked ? state.selected : []}
              celebrated={state.celebrated}
              onFlip={game.flip}
            />
          </>
        );

      case "completed":
        if (state.mode === GAME_MODES.twoPlayer && state.size !== null) {
          const { mode, size } = state;
          return (
            <TwoPlayerResult
              pairsFound={state.pairsFound}
              onPlayAgain={() => game.playAgain(mode, size)}
            />
          );
        }
        if (state.size === null) return null;
        return (
          <Result
            seconds={state.seconds}
            attempts={state.attempts}
            boardSize={state.size}
            gameId={state.gameId}
            onSaved={startOver}
          />
        );
    }
  };

  // "finishing" shares the board screen, so it must not remount it.
  const screenKey = state.phase === "finishing" ? "playing" : state.phase;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div>
          {state.phase !== "selectMode" && <ResetButton onClick={startOver} />}
        </div>
        <h1 className={styles.title}>
          <span aria-hidden="true">🧚 </span>
          Eden's Memory Game
        </h1>
      </header>
      <main key={page === "game" ? screenKey : page} className={styles.main}>
        {page === "photos" && <PhotoManager />}
        {page === "families" && <OwnerPage />}
        {page === "game" && renderScreen()}
      </main>
      {state.phase === "completed" && <Confetti />}
    </div>
  );
}

export default App;
