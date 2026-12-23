import { BOARD_SIZES, boardLabel } from "../../constants/boardSizes";
import type { HighScores as HighScoresData, Score } from "../../types";
import styles from "./HighScores.module.css";

const LISTS = [
  { key: "four", size: BOARD_SIZES.small },
  { key: "six", size: BOARD_SIZES.big },
] as const satisfies readonly { key: keyof HighScoresData; size: number }[];

const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

type Props = {
  scores: HighScoresData;
};

const ScoreList = ({ scores }: { scores: Score[] }) =>
  scores.length === 0 ? (
    <p className={styles.empty}>No scores yet. Be the first!</p>
  ) : (
    <ol className={styles.rows}>
      {scores.map((score) => (
        <li className={styles.row} key={score.id}>
          <span className={styles.rank}>
            {(score.rank && MEDALS[score.rank]) ?? `${score.rank}.`}
          </span>
          <span className={styles.name}>{score.name}</span>
          <span className={styles.value}>{score.value}</span>
        </li>
      ))}
    </ol>
  );

export const HighScores = ({ scores }: Props) => (
  <section className={styles.highScores}>
    <h2 className={styles.title}>🏆 Top 10</h2>
    <div className={styles.lists}>
      {LISTS.map(({ key, size }) => (
        <div key={key} className={styles.list}>
          <h3 className={styles.listTitle}>{boardLabel(size)}</h3>
          <ScoreList scores={scores[key]} />
        </div>
      ))}
    </div>
  </section>
);
