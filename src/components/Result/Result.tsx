import { useCallback, useEffect, useState } from "react";
import { createScore, getRank } from "../../api/scores";
import { boardLabel, type BoardSize } from "../../constants/boardSizes";
import { HIGH_SCORE_LIMIT } from "../../constants/score";
import { calculateScore, ordinal } from "../../game/scoring";
import { useAsync } from "../../hooks/useAsync";
import { getErrorMessage } from "../../utils/errors";
import { SaveScoreForm } from "../SaveScoreForm/SaveScoreForm";
import styles from "./Result.module.css";

const RESET_AFTER_SAVE_MS = 1500;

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
    <div className={styles.result}>
      {isHighScore && <h4>Well done!</h4>}
      <h5>
        {rank !== undefined
          ? `You ranked ${ordinal(rank)} in ${label}!`
          : rankError
            ? "Couldn't check your rank."
            : "Checking your rank…"}
      </h5>
      <p>Time: {seconds} seconds</p>
      <p>Attempts: {attempts}</p>
      <p>Total Score: {score}</p>
      <p>Board Size: {label}</p>

      {isHighScore &&
        (saveStatus.state === "saved" ? (
          <p>Score saved!</p>
        ) : (
          <>
            <SaveScoreForm
              onSave={saveScore}
              isSaving={saveStatus.state === "saving"}
            />
            {saveStatus.state === "error" && (
              <p>Couldn't save your score: {saveStatus.message}</p>
            )}
          </>
        ))}
    </div>
  );
};
