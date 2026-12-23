import { useCallback, useEffect, useState } from "react";
import { createScore, getRank } from "../../api/scores";
import { boardLabel, type BoardSize } from "../../constants/boardSizes";
import { HIGH_SCORE_LIMIT } from "../../constants/score";
import {
  calculateScore,
  formatTime,
  ordinal,
  starRating,
} from "../../game/scoring";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import { SaveScoreForm } from "../SaveScoreForm/SaveScoreForm";
import styles from "./Result.module.css";

const RESET_AFTER_SAVE_MS = 1500;
const MAX_STARS = 3;

type SaveStatus =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "error"; message: string };

type Props = {
  seconds: number;
  attempts: number;
  boardSize: BoardSize;
  /** Called a moment after the score is saved. */
  onSaved: () => void;
};

export const Result = ({ seconds, attempts, boardSize, onSaved }: Props) => {
  const score = calculateScore(seconds, attempts);
  const stars = starRating((boardSize * boardSize) / 2, attempts);
  const fetchRank = useCallback(
    () => getRank(boardSize, score),
    [boardSize, score],
  );
  const { data: rank, error: rankError } = useAsync(fetchRank);
  const isHighScore = rank !== undefined && rank <= HIGH_SCORE_LIMIT;
  const [saveStatus, setSaveStatus] = useState<SaveStatus>({ state: "idle" });

  useEffect(() => {
    if (saveStatus.state !== "saved") return;
    const timeout = setTimeout(onSaved, RESET_AFTER_SAVE_MS);
    return () => clearTimeout(timeout);
  }, [saveStatus.state, onSaved]);

  const saveScore = async (name: string) => {
    setSaveStatus({ state: "saving" });
    try {
      await createScore({ name, value: score, boardSize });
      setSaveStatus({ state: "saved" });
    } catch (error) {
      setSaveStatus({ state: "error", message: getErrorMessage(error) });
    }
  };

  const label = boardLabel(boardSize);

  return (
    <section className={styles.result}>
      <div
        className={styles.stars}
        role="img"
        aria-label={`${stars} out of ${MAX_STARS} stars`}
      >
        {Array.from({ length: MAX_STARS }, (_, i) => (
          <span
            key={i}
            className={i < stars ? styles.star : styles.starEmpty}
            style={{ animationDelay: `${0.2 + i * 0.25}s` }}
          >
            ⭐
          </span>
        ))}
      </div>

      <h2 className={styles.heading}>
        {isHighScore ? "Well done!" : "You did it!"}
      </h2>
      <p className={styles.rank}>
        {rank !== undefined
          ? `You ranked ${ordinal(rank)} in ${label}!`
          : rankError
            ? "Couldn't check your rank."
            : "Checking your rank…"}
      </p>

      <dl className={styles.tiles}>
        <div className={styles.tile}>
          <dt>⏱️ Time</dt>
          <dd>{formatTime(seconds)}</dd>
        </div>
        <div className={styles.tile}>
          <dt>🎯 Attempts</dt>
          <dd>{attempts}</dd>
        </div>
        <div className={styles.tile}>
          <dt>🏆 Score</dt>
          <dd>{score}</dd>
        </div>
      </dl>

      {isHighScore &&
        (saveStatus.state === "saved" ? (
          <p className={styles.saved}>Score saved! 🎉</p>
        ) : (
          <>
            <SaveScoreForm
              onSave={saveScore}
              isSaving={saveStatus.state === "saving"}
            />
            {saveStatus.state === "error" && (
              <p className={styles.saveError}>
                Couldn't save your score: {saveStatus.message}
              </p>
            )}
          </>
        ))}
    </section>
  );
};
