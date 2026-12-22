import { BOARD_SIZES, boardLabel } from "../../constants/boardSizes";
import type { HighScores as HighScoresData, Score } from "../../types";
import styles from "./HighScores.module.css";

const LISTS = [
  { key: "four", size: BOARD_SIZES.small },
  { key: "six", size: BOARD_SIZES.big },
] as const satisfies readonly { key: keyof HighScoresData; size: number }[];

type Props = {
  scores: HighScoresData;
};

const ScoreList = ({ scores }: { scores: Score[] }) => (
  <div>
    {scores.map((score) => (
      <p className={styles.row} key={score.id}>
        {score.rank}.&nbsp;{score.name} - {score.value}
      </p>
    ))}
  </div>
);

export const HighScores = ({ scores }: Props) => (
  <div className={styles.highScores}>
    <h3>top 10 scores:</h3>
    <div className={styles.lists}>
      {LISTS.map(({ key, size }) => (
        <div key={key} className={styles.list}>
          <h4>{boardLabel(size)}</h4>
          <ScoreList scores={scores[key]} />
        </div>
      ))}
    </div>
  </div>
);
