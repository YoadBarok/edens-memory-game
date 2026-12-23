import { GAME_MODES, type GameMode } from "../../constants/gameModes";
import shared from "../../styles/shared.module.css";
import styles from "./GameModeSelector.module.css";

const OPTIONS: { mode: GameMode; icon: string; label: string; hint: string }[] =
  [
    {
      mode: GAME_MODES.standard,
      icon: "⭐",
      label: "Standard",
      hint: "Find the pairs, beat the clock",
    },
    {
      mode: GAME_MODES.edenMode,
      icon: "🦄",
      label: "Eden's mode",
      hint: "Flip any card you like",
    },
    {
      mode: GAME_MODES.twoPlayer,
      icon: "👯",
      label: "Two players",
      hint: "Take turns, most pairs wins",
    },
  ];

type Props = {
  onSelect: (mode: GameMode) => void;
};

export const GameModeSelector = ({ onSelect }: Props) => (
  <section className={styles.selector}>
    <h2 className={shared.screenTitle}>How do you want to play?</h2>
    <div className={shared.choices}>
      {OPTIONS.map(({ mode, icon, label, hint }) => (
        <button
          key={mode}
          type="button"
          className={shared.choice}
          onClick={() => onSelect(mode)}
        >
          <span className={shared.choiceIcon} aria-hidden="true">
            {icon}
          </span>
          <span className={shared.choiceTitle}>{label}</span>
          <span className={shared.choiceHint}>{hint}</span>
        </button>
      ))}
    </div>
  </section>
);
