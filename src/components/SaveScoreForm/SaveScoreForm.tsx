import { useState, type FormEvent } from "react";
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
        Enter your name:
      </label>
      <input
        id="player-name"
        className={styles.input}
        autoFocus
        maxLength={MAX_NAME_LENGTH}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save"}
      </button>
      {error && <p>{error}</p>}
    </form>
  );
};
