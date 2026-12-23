import { PLAYERS } from "../../constants/players";
import shared from "../../styles/shared.module.css";
import styles from "./TwoPlayerResult.module.css";

type Props = {
  pairsFound: [number, number];
  onPlayAgain: () => void;
};

export const TwoPlayerResult = ({ pairsFound, onPlayAgain }: Props) => {
  const [first, second] = pairsFound;
  const winner = first === second ? null : first > second ? 0 : 1;

  return (
    <section className={styles.result}>
      <span className={styles.trophy} aria-hidden="true">
        {winner === null ? "🤝" : PLAYERS[winner].icon}
      </span>
      <h2 className={styles.heading}>
        {winner === null ? "It's a tie!" : `${PLAYERS[winner].name} wins!`}
      </h2>
      <dl className={styles.scores}>
        {([0, 1] as const).map((player) => (
          <div
            key={player}
            className={`${styles.score} ${player === winner ? styles.winner : ""}`}
          >
            <dt>
              {PLAYERS[player].icon} {PLAYERS[player].name}
            </dt>
            <dd>
              {pairsFound[player]} {pairsFound[player] === 1 ? "pair" : "pairs"}
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" className={shared.pill} onClick={onPlayAgain}>
        Play again
      </button>
    </section>
  );
};
