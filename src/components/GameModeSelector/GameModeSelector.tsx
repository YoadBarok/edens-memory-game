import { GAME_MODES, type GameMode } from "../../constants/gameModes";
import styles from "./GameModeSelector.module.css";

const OPTIONS: { mode: GameMode; label: string }[] = [
  { mode: GAME_MODES.standard, label: "Standard" },
  { mode: GAME_MODES.edenMode, label: "Eden's mode" },
];

type Props = {
  onSelect: (mode: GameMode) => void;
};

export const GameModeSelector = ({ onSelect }: Props) => (
  <div className={styles.selector}>
    <h2>Select Game Mode:</h2>
    <div className={styles.buttons}>
      {OPTIONS.map(({ mode, label }) => (
        <button
          key={mode}
          type="button"
          className={styles.button}
          onClick={() => onSelect(mode)}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);
