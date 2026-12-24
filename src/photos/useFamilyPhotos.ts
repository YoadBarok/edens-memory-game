import { isAxiosError } from "axios";
import { useCallback, useEffect, useState } from "react";
import { fetchPhoto, listPhotos } from "../api/photos";
import { getErrorMessage } from "../utils/errors";
import {
  cachedPhotoIds,
  cachePhoto,
  clearCachedPhotos,
  getCachedPhoto,
  pruneCachedPhotos,
} from "./photoCache";

const CODE_KEY = "familyCode";
/** Remembered for offline starts, when the server can't say. */
const NAME_KEY = "familyName";

export type FamilyPhotos =
  | { status: "locked"; error?: string }
  | { status: "loading" }
  | { status: "ready"; familyName: string; photos: string[] };

const isWrongCode = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 401;

/** The family and photo ids to show: the server's, or the cached ones offline. */
const loadList = async (familyCode: string) => {
  try {
    const list = await listPhotos({ familyCode });
    localStorage.setItem(NAME_KEY, list.familyName);
    void pruneCachedPhotos(list.ids);
    return list;
  } catch (error) {
    if (isAxiosError(error) && !error.response) {
      return {
        familyName: localStorage.getItem(NAME_KEY) ?? "Family",
        ids: await cachedPhotoIds(),
      };
    }
    throw error;
  }
};

const loadPhoto = async (id: string, familyCode: string) => {
  const cached = await getCachedPhoto(id);
  if (cached) return cached;
  const photo = await fetchPhoto(id, { familyCode });
  await cachePhoto(id, photo);
  return photo;
};

/**
 * The family photo card set. The family code is entered once per phone and
 * remembered; photos become local object URLs, which work as card images.
 */
export const useFamilyPhotos = () => {
  const [code, setCode] = useState(() => localStorage.getItem(CODE_KEY));
  const [state, setState] = useState<FamilyPhotos>(() =>
    code ? { status: "loading" } : { status: "locked" },
  );

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    const urls: string[] = [];
    setState({ status: "loading" });
    (async () => {
      try {
        const { familyName, ids } = await loadList(code);
        const results = await Promise.allSettled(
          ids.map((id) => loadPhoto(id, code)),
        );
        for (const result of results) {
          if (result.status === "fulfilled") {
            urls.push(URL.createObjectURL(result.value));
          }
        }
        if (!cancelled) {
          localStorage.setItem(CODE_KEY, code);
          setState({ status: "ready", familyName, photos: urls });
        }
      } catch (error) {
        if (cancelled) return;
        if (isWrongCode(error)) {
          localStorage.removeItem(CODE_KEY);
          setCode(null);
          setState({ status: "locked", error: "That's not the family code" });
        } else {
          setState({ status: "locked", error: getErrorMessage(error) });
        }
      }
    })();
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [code]);

  const unlock = useCallback((familyCode: string) => {
    setCode(familyCode.trim());
  }, []);

  const lock = useCallback(() => {
    localStorage.removeItem(CODE_KEY);
    localStorage.removeItem(NAME_KEY);
    void clearCachedPhotos();
    setCode(null);
    setState({ status: "locked" });
  }, []);

  return { ...state, unlock, lock };
};
