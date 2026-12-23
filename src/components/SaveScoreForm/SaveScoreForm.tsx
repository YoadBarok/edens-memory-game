import { useState, type FormEvent } from "react";
import shared from "../../styles/shared.module.css";
import styles from "./SaveScoreForm.module.css";

const MAX_NAME_LENGTH = 15;

type Props = {
  onSave: (name: string) => void;
  isSaving: boolean;
};

export const SaveScoreForm = ({ onSave, isSaving }: Props) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name cannot be empty!");
      return;
    }
    setError("");
    onSave(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label htmlFor="player-name" className={styles.label}>
        You made the leaderboard! What's your name?
      </label>
      <div className={styles.row}>
        <input
          id="player-name"
          className={styles.input}
          autoFocus
          maxLength={MAX_NAME_LENGTH}
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className={shared.pill} disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  );
};
