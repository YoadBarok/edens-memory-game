import { formatTime } from "../../game/scoring";
import styles from "./Stats.module.css";

type Props = {
  attempts: number;
  seconds: number;
};

export const Stats = ({ attempts, seconds }: Props) => (
  <div className={styles.stats}>
    <span className={styles.badge}>
      <span aria-hidden="true">🎯</span>
      <span>
        {attempts} {attempts === 1 ? "Attempt" : "Attempts"}
      </span>
    </span>
    <span className={styles.badge}>
      <span aria-hidden="true">⏱️</span>
      <span aria-label={`${seconds} seconds`}>{formatTime(seconds)}</span>
    </span>
  </div>
);
