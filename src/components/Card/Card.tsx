import type { Card as CardModel } from "../../game/gameReducer";
import styles from "./Card.module.css";

type Props = {
  card: CardModel;
  large: boolean;
  disabled: boolean;
  /** Shown instead of the card's face during the finish animation. */
  overlay?: string;
  onFlip: (id: number) => void;
};

export const Card = ({ card, large, disabled, overlay, onFlip }: Props) => {
  const isFaceUp = card.status !== "hidden";
  const content = overlay ?? (isFaceUp ? card.image : "");

  return (
    <button
      type="button"
      className={`${styles.card} ${large ? styles.large : styles.small} ${styles[card.status]}`}
      disabled={disabled}
      aria-label={isFaceUp ? card.image : "Hidden card"}
      onClick={() => onFlip(card.id)}
    >
      {content}
    </button>
  );
};
