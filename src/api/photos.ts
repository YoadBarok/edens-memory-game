import { apiClient } from "./client";

/** Who is asking: viewers send the family code, the photo manager the admin token. */
export type PhotoAccess = { familyCode: string } | { adminToken: string };

const headersFor = (access: PhotoAccess) =>
  "familyCode" in access
    ? { "x-family-code": access.familyCode }
    : { "x-admin-token": access.adminToken };

export const listPhotos = async (access: PhotoAccess) => {
  const { data } = await apiClient.get<{ id: string }[]>("/photos", {
    headers: headersFor(access),
  });
  return data.map(({ id }) => id);
};

export const fetchPhoto = async (id: string, access: PhotoAccess) => {
  const { data } = await apiClient.get<Blob>(`/photos/${id}`, {
    headers: headersFor(access),
    responseType: "blob",
    timeout: 30_000,
  });
  return data;
};

export const uploadPhoto = async (photo: Blob, adminToken: string) => {
  const form = new FormData();
  form.append("photo", photo, "photo.jpg");
  const { data } = await apiClient.post<{ id: string }>("/photos", form, {
    headers: headersFor({ adminToken }),
    timeout: 60_000,
  });
  return data.id;
};

export const deletePhoto = async (id: string, adminToken: string) => {
  await apiClient.delete(`/photos/${id}`, {
    headers: headersFor({ adminToken }),
  });
};
