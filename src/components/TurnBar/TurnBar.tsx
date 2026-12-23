import { PLAYERS } from "../../constants/players";
import type { PlayerIndex } from "../../game/gameReducer";
import styles from "./TurnBar.module.css";

type Props = {
  currentPlayer: PlayerIndex;
  pairsFound: [number, number];
};

export const TurnBar = ({ currentPlayer, pairsFound }: Props) => (
  <div className={styles.turnBar}>
    {([0, 1] as const).map((player) => {
      const isActive = player === currentPlayer;
      return (
        <div
          key={player}
          className={`${styles.player} ${styles[`player${player}`]} ${isActive ? styles.active : ""}`}
          aria-current={isActive ? "true" : undefined}
        >
          <span className={styles.icon} aria-hidden="true">
            {PLAYERS[player].icon}
          </span>
          <span className={styles.name}>{PLAYERS[player].name}</span>
          <span className={styles.pairs}>
            {pairsFound[player]} {pairsFound[player] === 1 ? "pair" : "pairs"}
          </span>
        </div>
      );
    })}
    <p className={styles.srOnly} aria-live="polite">
      {PLAYERS[currentPlayer].name}'s turn
    </p>
  </div>
);
