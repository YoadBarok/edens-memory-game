import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../utils/errors";

type AsyncState<T> = {
  data: T | undefined;
  error: string | null;
  isLoading: boolean;
};

/**
 * Runs `fn` on mount and whenever it changes (wrap it in useCallback),
 * ignoring results that arrive after unmount or a newer run.
 */
export const useAsync = <T>(fn: () => Promise<T>) => {
  const [state, setState] = useState<AsyncState<T>>({
    data: undefined,
    error: null,
    isLoading: true,
  });
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fn().then(
      (data) => !cancelled && setState({ data, error: null, isLoading: false }),
      (error: unknown) =>
        !cancelled &&
        setState({
          data: undefined,
          error: getErrorMessage(error),
          isLoading: false,
        }),
    );
    return () => {
      cancelled = true;
    };
  }, [fn, runId]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, error: null, isLoading: true }));
    setRunId((id) => id + 1);
  }, []);

  return { ...state, reload };
};
