import { apiClient } from "./client";

export const fetchImages = async () => {
  const { data } = await apiClient.get<string[]>("/images");
  return data;
};
