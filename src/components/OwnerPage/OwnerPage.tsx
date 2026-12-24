import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  adoptLegacyPhotos,
  createFamily,
  listFamilies,
  replaceFamilyCodes,
  type Family,
  type FamilyCodes,
} from "../../api/families";
import { getErrorMessage } from "../../utils/errors";
import shared from "../../styles/shared.module.css";
import styles from "./OwnerPage.module.css";

const TOKEN_KEY = "ownerToken";

type Data = { families: Family[]; legacyPhotoCount: number };
/** Codes are only known right after they're made, so they're shown once. */
type ShownCodes = FamilyCodes & { familyName: string };

/** The owner creates families and hands out their codes (`/#/families`). */
export const OwnerPage = () => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [tokenInput, setTokenInput] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [name, setName] = useState("");
  const [shown, setShown] = useState<ShownCodes | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (ownerToken: string) => {
    setError(null);
    try {
      setData(await listFamilies(ownerToken));
      localStorage.setItem(TOKEN_KEY, ownerToken);
    } catch (err) {
      setError(getErrorMessage(err));
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

  if (!token) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      if (tokenInput.trim()) setToken(tokenInput.trim());
    };
    return (
      <form className={styles.page} onSubmit={submit}>
        <h2 className={shared.screenTitle}>👪 Families</h2>
        <label htmlFor="owner-token">Owner code</label>
        <input
          id="owner-token"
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

  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
      await load(token);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    void run(async () => {
      const family = await createFamily(name.trim(), token);
      setShown({ familyName: family.name, ...family });
      setName("");
    });
  };

  const newCodes = (family: Family) => {
    if (
      !window.confirm(
        `New codes for ${family.name}? The old ones stop working.`,
      )
    ) {
      return;
    }
    void run(async () => {
      setShown({
        familyName: family.name,
        ...(await replaceFamilyCodes(family.id, token)),
      });
    });
  };

  const adopt = (family: Family) =>
    void run(async () => {
      await adoptLegacyPhotos(family.id, token);
    });

  return (
    <section className={styles.page}>
      <h2 className={shared.screenTitle}>👪 Families</h2>

      {shown && (
        <div className={styles.codes} role="status">
          <p>
            <strong>Codes for {shown.familyName}</strong> (shown only now, so
            write them down):
          </p>
          <dl>
            <dt>Family code (for every phone)</dt>
            <dd>{shown.viewCode}</dd>
            <dt>Photo manager code (at #/photos)</dt>
            <dd>{shown.adminCode}</dd>
          </dl>
          <button
            type="button"
            className={styles.link}
            onClick={() => setShown(null)}
          >
            Done
          </button>
        </div>
      )}

      <form className={styles.row} onSubmit={add}>
        <input
          aria-label="Family name"
          placeholder="Family name"
          className={styles.input}
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className={shared.pill}>
          Add family
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {data === null ? (
        <p>Loading…</p>
      ) : (
        <ul className={styles.list} aria-label="Families">
          {data.families.map((family) => (
            <li key={family.id} className={styles.family}>
              <span>
                <strong>{family.name}</strong> · {family.photoCount} photos
              </span>
              <span className={styles.actions}>
                {data.legacyPhotoCount > 0 && (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() => adopt(family)}
                  >
                    Move the {data.legacyPhotoCount} old photos here
                  </button>
                )}
                <button
                  type="button"
                  className={styles.link}
                  onClick={() => newCodes(family)}
                >
                  New codes
                </button>
              </span>
            </li>
          ))}
          {data.families.length === 0 && <li>No families yet.</li>}
        </ul>
      )}

      <a href="#" className={styles.link}>
        ← Back to the game
      </a>
    </section>
  );
};
