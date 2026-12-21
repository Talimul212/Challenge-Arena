import { useCallback, useEffect, useState } from "react";
import { publicRequest } from "../requestMethod";
import { getErrorMessage } from "../helpers/errorMessage";

// Loads data for one page. An empty path loads nothing.
export const useData = (path) => {
  const [state, setState] = useState({ data: null, error: null });
  const load = useCallback(async () => {
    if (!path) return;
    try {
      const res = await publicRequest.get(path);
      setState({ data: res.data.data, error: null });
    } catch (err) {
      setState((old) => ({ ...old, error: getErrorMessage(err) }));
    }
  }, [path]);
  useEffect(() => {
    load();
  }, [load]);
  return { ...state, load };
};
