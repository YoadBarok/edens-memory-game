import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  deletePhoto,
  fetchPhoto,
  listPhotos,
  uploadPhoto,
} from "../../api/photos";
import { resizePhoto } from "../../photos/resizePhoto";
import { getErrorMessage } from "../../utils/errors";
import shared from "../../styles/shared.module.css";
import styles from "./PhotoManager.module.css";

const CODE_KEY = "photoManagerCode";

type Photo = { id: string; url: string };
type Loaded = { familyName: string; photos: Photo[] };

/** A family adds and removes its photos (`/#/photos`), with its manager code. */
export const PhotoManager = () => {
  const [code, setCode] = useState(() => localStorage.getItem(CODE_KEY));
  const [codeInput, setCodeInput] = useState("");
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (managerCode: string) => {
    setError(null);
    try {
      const { familyName, ids } = await listPhotos({ managerCode });
      const photos = await Promise.all(
        ids.map(async (id) => ({
          id,
          url: URL.createObjectURL(await fetchPhoto(id, { managerCode })),
        })),
      );
      localStorage.setItem(CODE_KEY, managerCode);
      setLoaded({ familyName, photos });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoaded(null);
      localStorage.removeItem(CODE_KEY);
      setCode(null);
    }
  }, []);

  useEffect(() => {
    if (code) void load(code);
  }, [code, load]);

  useEffect(
    () => () =>
      loaded?.photos.forEach((photo) => URL.revokeObjectURL(photo.url)),
    [loaded],
  );

  if (!code) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      if (codeInput.trim()) setCode(codeInput.trim());
    };
    return (
      <form className={styles.login} onSubmit={submit}>
        <h2 className={shared.screenTitle}>📸 Family photos</h2>
        <label htmlFor="manager-code">Photo manager code</label>
        <input
          id="manager-code"
          type="password"
          className={styles.input}
          value={codeInput}
          onChange={(event) => setCodeInput(event.target.value)}
          autoCapitalize="none"
        />
        <button type="submit" className={shared.pill}>
          Open
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    );
  }

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const list = [...files];
    for (const [i, file] of list.entries()) {
      setStatus(`Uploading ${i + 1} of ${list.length}…`);
      try {
        await uploadPhoto(await resizePhoto(file), code);
      } catch (err) {
        setError(`${file.name}: ${getErrorMessage(err)}`);
      }
    }
    setStatus(null);
    await load(code);
  };

  const remove = async (id: string) => {
    if (!window.confirm("Remove this photo?")) return;
    try {
      await deletePhoto(id, code);
      setLoaded(
        (current) =>
          current && {
            ...current,
            photos: current.photos.filter((photo) => photo.id !== id),
          },
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const signOut = () => {
    localStorage.removeItem(CODE_KEY);
    setCode(null);
    setLoaded(null);
  };

  return (
    <section className={styles.manager}>
      <h2 className={shared.screenTitle}>
        📸 {loaded?.familyName ?? "Family"} photos
      </h2>
      <p className={styles.hint}>
        A 4x4 board uses 8 photos, 6x6 uses 18. Photos are cropped to a square.
      </p>
      <label className={shared.pill}>
        ➕ Add photos
        <input
          type="file"
          accept="image/*"
          multiple
          className={styles.fileInput}
          onChange={(event) => void add(event.target.files)}
          disabled={status !== null}
        />
      </label>
      {status && <p>{status}</p>}
      {error && <p role="alert">{error}</p>}
      {loaded === null ? (
        <p>Loading…</p>
      ) : (
        <ul className={styles.grid} aria-label="Photos">
          {loaded.photos.map((photo) => (
            <li key={photo.id} className={styles.item}>
              <img src={photo.url} alt="" className={styles.photo} />
              <button
                type="button"
                className={styles.remove}
                aria-label="Remove photo"
                onClick={() => void remove(photo.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.footer}>
        <a href="#" className={styles.back}>
          ← Back to the game
        </a>
        <button type="button" className={styles.signOut} onClick={signOut}>
          Sign out
        </button>
      </div>
    </section>
  );
};
