import styles from "./Spinner.module.css";

export const Spinner = () => (
  <div className={styles.spinner} role="status">
    <span className={styles.bunny} aria-hidden="true">
      🐇
    </span>
    <span>Loading…</span>
  </div>
);
