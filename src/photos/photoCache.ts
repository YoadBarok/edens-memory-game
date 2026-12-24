/**
 * Family photos kept on the phone (Cache Storage), so photo games work
 * offline in the installed app. A no-op where Cache Storage isn't available.
 */
const CACHE_NAME = "family-photos";
const keyFor = (id: string) => `/family-photos/${id}`;
const open = () =>
  typeof caches === "undefined" ? null : caches.open(CACHE_NAME);

export const getCachedPhoto = async (id: string) => {
  const response = await (await open())?.match(keyFor(id));
  return response ? response.blob() : null;
};

export const cachePhoto = async (id: string, photo: Blob) => {
  await (await open())?.put(keyFor(id), new Response(photo));
};

export const cachedPhotoIds = async () => {
  const keys = (await (await open())?.keys()) ?? [];
  return keys.map((request) => new URL(request.url).pathname.split("/").pop()!);
};

/** Drops photos that were deleted on the server. */
export const pruneCachedPhotos = async (keepIds: readonly string[]) => {
  const cache = await open();
  if (!cache) return;
  for (const id of await cachedPhotoIds()) {
    if (!keepIds.includes(id)) await cache.delete(keyFor(id));
  }
};

export const clearCachedPhotos = async () => {
  if (typeof caches !== "undefined") await caches.delete(CACHE_NAME);
};
