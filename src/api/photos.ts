import { apiClient } from "./client";

/**
 * Which family is asking: viewers send the family code, the family's photo
 * manager its photo-manager code. The server finds the family from it.
 */
export type PhotoAccess = { familyCode: string } | { managerCode: string };

const headersFor = (access: PhotoAccess) =>
  "familyCode" in access
    ? { "x-family-code": access.familyCode }
    : { "x-family-admin-code": access.managerCode };

export type FamilyPhotoList = { familyName: string; ids: string[] };

export const listPhotos = async (
  access: PhotoAccess,
): Promise<FamilyPhotoList> => {
  const { data } = await apiClient.get<{
    family: { name: string };
    photos: { id: string }[];
  }>("/photos", { headers: headersFor(access) });
  return {
    familyName: data.family.name,
    ids: data.photos.map(({ id }) => id),
  };
};

export const fetchPhoto = async (id: string, access: PhotoAccess) => {
  const { data } = await apiClient.get<Blob>(`/photos/${id}`, {
    headers: headersFor(access),
    responseType: "blob",
    timeout: 30_000,
  });
  return data;
};

export const uploadPhoto = async (photo: Blob, managerCode: string) => {
  const form = new FormData();
  form.append("photo", photo, "photo.jpg");
  const { data } = await apiClient.post<{ id: string }>("/photos", form, {
    headers: headersFor({ managerCode }),
    timeout: 60_000,
  });
  return data.id;
};

export const deletePhoto = async (id: string, managerCode: string) => {
  await apiClient.delete(`/photos/${id}`, {
    headers: headersFor({ managerCode }),
  });
};
