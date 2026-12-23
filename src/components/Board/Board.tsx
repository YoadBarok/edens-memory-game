import { BOARD_SIZES, type BoardSize } from "../../constants/boardSizes";
import { GAME_MODES, type GameMode } from "../../constants/gameModes";
import { FINISH_EMOJI } from "../../constants/timing";
import type { Card as CardModel } from "../../game/gameReducer";
import { Card } from "../Card/Card";
import styles from "./Board.module.css";

type Props = {
  cards: CardModel[];
  size: BoardSize;
  mode: GameMode;
  celebrated: number;
  onFlip: (id: number) => void;
};

export const Board = ({ cards, size, mode, celebrated, onFlip }: Props) => (
  <div
    role="group"
    aria-label="Game board"
    className={styles.board}
    style={{ gridTemplateColumns: `repeat(${size}, auto)` }}
  >
    {cards.map((card, index) => (
      <Card
        key={card.id}
        card={card}
        large={size === BOARD_SIZES.small}
        disabled={mode === GAME_MODES.standard && card.status !== "hidden"}
        overlay={index < celebrated ? FINISH_EMOJI : undefined}
        onFlip={onFlip}
      />
    ))}
  </div>
);
