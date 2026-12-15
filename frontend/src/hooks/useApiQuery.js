import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../api/client.js";

export const useApiQuery = (queryFn, dependencies = []) => {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [version, setVersion] = useState(0);
  const queryRef = useRef(queryFn);
  queryRef.current = queryFn;

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: "" }));

    queryRef
      .current()
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setState({ data: null, loading: false, error: getErrorMessage(error) });
        }
      });

    return () => {
      active = false;
    };
  }, [...dependencies, version]);

  return {
    ...state,
    reload: () => setVersion((current) => current + 1),
  };
};
