import styles from "./ResetButton.module.css";

type Props = {
  onClick: () => void;
};

export const ResetButton = ({ onClick }: Props) => (
  <button
    type="button"
    className={styles.button}
    onClick={onClick}
    aria-label="Start over"
    title="Start over"
  >
    🏠
  </button>
);
