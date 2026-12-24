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

export type FamilyPhotos =
  | { status: "locked"; error?: string }
  | { status: "loading" }
  | { status: "ready"; photos: string[] };

const isWrongCode = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 401;

/** The photo ids to show: the server's list, or what's cached when offline. */
const loadIds = async (familyCode: string) => {
  try {
    const ids = await listPhotos({ familyCode });
    void pruneCachedPhotos(ids);
    return ids;
  } catch (error) {
    if (isAxiosError(error) && !error.response) return cachedPhotoIds();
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
        const ids = await loadIds(code);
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
          setState({ status: "ready", photos: urls });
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
    void clearCachedPhotos();
    setCode(null);
    setState({ status: "locked" });
  }, []);

  return { ...state, unlock, lock };
};
