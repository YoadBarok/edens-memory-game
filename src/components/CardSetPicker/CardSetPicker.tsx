import styles from "./CardSetPicker.module.css";

export type CardSet = "emoji" | "family";

type Props = {
  value: CardSet;
  onChange: (value: CardSet) => void;
};

const OPTIONS: { value: CardSet; label: string }[] = [
  { value: "emoji", label: "🌈 Emoji" },
  { value: "family", label: "📸 Family" },
];

/** Which pictures go on the cards; shown once family photos are unlocked. */
export const CardSetPicker = ({ value, onChange }: Props) => (
  <div className={styles.picker} role="radiogroup" aria-label="Cards">
    {OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={value === option.value}
        className={styles.option}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);
