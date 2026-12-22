import { Circles } from "react-loader-spinner";
import styles from "./Spinner.module.css";

export const Spinner = () => (
  <div className={styles.spinner} role="status" aria-label="Loading">
    <Circles color="rgb(240, 172, 238)" />
  </div>
);
