import {
  BOARD_SIZES,
  boardLabel,
  type BoardSize,
} from "../../constants/boardSizes";
import shared from "../../styles/shared.module.css";
import styles from "./SizeSelector.module.css";

const OPTIONS: { size: BoardSize; icon: string; level: string }[] = [
  { size: BOARD_SIZES.small, icon: "🌸", level: "Easy" },
  { size: BOARD_SIZES.big, icon: "👑", level: "Tricky" },
];

type Props = {
  onSelect: (size: BoardSize) => void;
};

export const SizeSelector = ({ onSelect }: Props) => (
  <section className={styles.selector}>
    <h2 className={shared.screenTitle}>Pick a board</h2>
    <div className={shared.choices}>
      {OPTIONS.map(({ size, icon, level }) => (
        <button
          key={size}
          type="button"
          className={shared.choice}
          onClick={() => onSelect(size)}
        >
          <span className={shared.choiceIcon} aria-hidden="true">
            {icon}
          </span>
          <span className={shared.choiceTitle}>{boardLabel(size)}</span>
          <span className={shared.choiceHint}>
            {level} · {size * size} cards
          </span>
        </button>
      ))}
    </div>
  </section>
);
