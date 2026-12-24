import { useState, type FormEvent } from "react";
import type { FamilyPhotos } from "../../photos/useFamilyPhotos";
import shared from "../../styles/shared.module.css";
import styles from "./FamilyPhotosPanel.module.css";

type Props = {
  photos: FamilyPhotos;
  onUnlock: (code: string) => void;
  onLock: () => void;
};

/** Start-screen entry point: enter the family code once, or see it's on. */
export const FamilyPhotosPanel = ({ photos, onUnlock, onLock }: Props) => {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");

  if (photos.status === "loading") {
    return <p className={styles.note}>📸 Loading family photos…</p>;
  }

  if (photos.status === "ready") {
    return (
      <p className={styles.note}>
        📸 {photos.familyName} · {photos.photos.length} photos ready{" "}
        <button type="button" className={styles.link} onClick={onLock}>
          Turn off
        </button>
      </p>
    );
  }

  if (!open && !photos.error) {
    return (
      <button
        type="button"
        className={shared.pill}
        onClick={() => setOpen(true)}
      >
        📸 Family photos
      </button>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.trim()) onUnlock(code);
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.label} htmlFor="family-code">
        📸 Family code
      </label>
      <div className={styles.row}>
        <input
          id="family-code"
          className={styles.input}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
        />
        <button type="submit" className={shared.pill}>
          Unlock
        </button>
      </div>
      {photos.error && (
        <p className={styles.error} role="alert">
          {photos.error}
        </p>
      )}
    </form>
  );
};
