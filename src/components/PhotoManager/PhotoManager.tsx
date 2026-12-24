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

const TOKEN_KEY = "adminToken";

type Photo = { id: string; url: string };

/** Add and remove family photos (`/#/photos`). Needs the admin token. */
export const PhotoManager = () => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [tokenInput, setTokenInput] = useState("");
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (adminToken: string) => {
    setError(null);
    try {
      const ids = await listPhotos({ adminToken });
      const loaded = await Promise.all(
        ids.map(async (id) => ({
          id,
          url: URL.createObjectURL(await fetchPhoto(id, { adminToken })),
        })),
      );
      localStorage.setItem(TOKEN_KEY, adminToken);
      setPhotos(loaded);
    } catch (err) {
      setError(getErrorMessage(err));
      setPhotos(null);
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

  useEffect(
    () => () => photos?.forEach((photo) => URL.revokeObjectURL(photo.url)),
    [photos],
  );

  if (!token) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      if (tokenInput.trim()) setToken(tokenInput.trim());
    };
    return (
      <form className={styles.login} onSubmit={submit}>
        <h2 className={shared.screenTitle}>📸 Family photos</h2>
        <label htmlFor="admin-token">Admin code</label>
        <input
          id="admin-token"
          type="password"
          className={styles.input}
          value={tokenInput}
          onChange={(event) => setTokenInput(event.target.value)}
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
        await uploadPhoto(await resizePhoto(file), token);
      } catch (err) {
        setError(`${file.name}: ${getErrorMessage(err)}`);
      }
    }
    setStatus(null);
    await load(token);
  };

  const remove = async (id: string) => {
    if (!window.confirm("Remove this photo?")) return;
    try {
      await deletePhoto(id, token);
      setPhotos(
        (current) => current?.filter((photo) => photo.id !== id) ?? null,
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section className={styles.manager}>
      <h2 className={shared.screenTitle}>📸 Family photos</h2>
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
      {photos === null ? (
        <p>Loading…</p>
      ) : (
        <ul className={styles.grid} aria-label="Photos">
          {photos.map((photo) => (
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
      <a href="#" className={styles.back}>
        ← Back to the game
      </a>
    </section>
  );
};
