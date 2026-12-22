import {
  BOARD_SIZES,
  boardLabel,
  type BoardSize,
} from "../../constants/boardSizes";
import styles from "./SizeSelector.module.css";

const OPTIONS: BoardSize[] = [BOARD_SIZES.big, BOARD_SIZES.small];

type Props = {
  onSelect: (size: BoardSize) => void;
};

export const SizeSelector = ({ onSelect }: Props) => (
  <div className={styles.selector}>
    <h2>Select size:</h2>
    <div className={styles.buttons}>
      {OPTIONS.map((size) => (
        <button
          key={size}
          type="button"
          className={styles.button}
          onClick={() => onSelect(size)}
        >
          {boardLabel(size)}
        </button>
      ))}
    </div>
  </div>
);
