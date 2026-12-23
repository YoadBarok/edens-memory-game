import type { CSSProperties } from "react";
import type { BoardSize } from "../../constants/boardSizes";
import { GAME_MODES, type GameMode } from "../../constants/gameModes";
import { FINISH_EMOJI } from "../../constants/timing";
import type { Card as CardModel } from "../../game/gameReducer";
import { Card } from "../Card/Card";
import styles from "./Board.module.css";

type Props = {
  cards: CardModel[];
  size: BoardSize;
  mode: GameMode;
  mismatchedIds: number[];
  celebrated: number;
  onFlip: (id: number) => void;
};

export const Board = ({
  cards,
  size,
  mode,
  mismatchedIds,
  celebrated,
  onFlip,
}: Props) => (
  <div
    role="group"
    aria-label="Game board"
    className={styles.board}
    style={{ "--cols": size } as CSSProperties}
  >
    {cards.map((card, index) => (
      <div
        key={card.id}
        className={styles.cell}
        style={{ "--i": index } as CSSProperties}
      >
        <Card
          card={card}
          disabled={mode !== GAME_MODES.edenMode && card.status !== "hidden"}
          mismatched={mismatchedIds.includes(card.id)}
          overlay={index < celebrated ? FINISH_EMOJI : undefined}
          onFlip={onFlip}
        />
      </div>
    ))}
  </div>
);
