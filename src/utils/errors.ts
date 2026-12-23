import { isAxiosError } from "axios";

/** Prefers the server's own message (e.g. "Please choose a friendlier name"). */
export const getErrorMessage = (error: unknown) => {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (message) return message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
};
