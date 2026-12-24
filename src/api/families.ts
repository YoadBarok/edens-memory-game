import { apiClient } from "./client";

/** The owner's family management; every call needs the owner token. */
export type Family = {
  id: string;
  name: string;
  createdAt: string;
  photoCount: number;
};
export type FamilyCodes = { viewCode: string; adminCode: string };

const headers = (ownerToken: string) => ({ "x-admin-token": ownerToken });

export const listFamilies = async (ownerToken: string) => {
  const { data } = await apiClient.get<{
    families: Family[];
    legacyPhotoCount: number;
  }>("/families", { headers: headers(ownerToken) });
  return data;
};

export const createFamily = async (name: string, ownerToken: string) => {
  const { data } = await apiClient.post<
    { id: string; name: string } & FamilyCodes
  >("/families", { name }, { headers: headers(ownerToken) });
  return data;
};

export const replaceFamilyCodes = async (id: string, ownerToken: string) => {
  const { data } = await apiClient.post<FamilyCodes>(
    `/families/${id}/codes`,
    undefined,
    { headers: headers(ownerToken) },
  );
  return data;
};

export const adoptLegacyPhotos = async (id: string, ownerToken: string) => {
  const { data } = await apiClient.post<{ moved: number }>(
    `/families/${id}/adopt-legacy-photos`,
    undefined,
    { headers: headers(ownerToken), timeout: 60_000 },
  );
  return data.moved;
};
