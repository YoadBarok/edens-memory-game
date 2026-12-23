import styles from "./Stats.module.css";

type Props = {
  attempts: number;
  seconds: number;
};

export const Stats = ({ attempts, seconds }: Props) => (
  <div className={styles.stats}>
    <h4>
      {attempts} {attempts === 1 ? "Attempt" : "Attempts"}
    </h4>
    <h4>Time:</h4>
    <p>{seconds}</p>
  </div>
);
