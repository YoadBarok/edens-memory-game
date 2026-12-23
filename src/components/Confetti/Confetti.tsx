import { useMemo, type CSSProperties } from "react";
import styles from "./Confetti.module.css";

const COLORS = ["#ff6fb5", "#b28dff", "#6fdcaa", "#ffc94d", "#7cc8ff"];
const PIECE_COUNT = 70;

/** A one-off burst of falling confetti; purely decorative. */
export const Confetti = () => {
  const pieces = useMemo(
    () =>
      Array.from({ length: PIECE_COUNT }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.4 + Math.random() * 1.8,
        spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
        color: COLORS[i % COLORS.length],
        round: i % 3 === 0,
      })),
    [],
  );

  return (
    <div className={styles.confetti} aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`${styles.piece} ${p.round ? styles.round : ""}`}
          style={
            {
              left: `${p.left}%`,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--spin": `${p.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
};
