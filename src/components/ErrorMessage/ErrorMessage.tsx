import shared from "../../styles/shared.module.css";
import styles from "./ErrorMessage.module.css";

type Props = {
  message: string;
  onRetry?: () => void;
};

export const ErrorMessage = ({ message, onRetry }: Props) => (
  <div className={styles.error} role="alert">
    <span className={styles.icon} aria-hidden="true">
      🙀
    </span>
    <p>{message}</p>
    {onRetry && (
      <button type="button" className={shared.pill} onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
