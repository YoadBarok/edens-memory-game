import { isPhotoFace } from "../../game/faces";
import type { Card as CardModel } from "../../game/gameReducer";
import styles from "./Card.module.css";

type Props = {
  card: CardModel;
  disabled: boolean;
  /** Part of a wrong pair that is about to flip back. */
  mismatched: boolean;
  /** Shown instead of the card's face during the finish animation. */
  overlay?: string;
  onFlip: (id: number) => void;
};

export const Card = ({
  card,
  disabled,
  mismatched,
  overlay,
  onFlip,
}: Props) => {
  const isFaceUp = card.status !== "hidden";
  const isPhoto = isPhotoFace(card.image);
  const className = [
    styles.card,
    isFaceUp && styles.faceUp,
    card.status === "matched" && styles.matched,
    mismatched && styles.mismatched,
    card.owner !== undefined && styles[`owner${card.owner}`],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      aria-label={
        isFaceUp ? (isPhoto ? "Family photo" : card.image) : "Hidden card"
      }
      onClick={() => onFlip(card.id)}
    >
      <span className={styles.inner} aria-hidden="true">
        <span className={`${styles.face} ${styles.back}`}>🐇</span>
        {/* Always rendered so the face stays visible while flipping back. */}
        <span className={`${styles.face} ${styles.front}`}>
          {overlay ??
            (isPhoto ? (
              <img className={styles.photo} src={card.image} alt="" />
            ) : (
              card.image
            ))}
        </span>
      </span>
    </button>
  );
};
