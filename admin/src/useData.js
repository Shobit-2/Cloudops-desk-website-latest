import { useCallback, useEffect, useState } from 'react';
import { api } from './lib.js';

// Loads an API path and re-loads when it changes. Keeps loading, error and data separate so
// "no data yet", "permission missing" and "failed" can each be shown differently.
export function useData(path) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const load = useCallback(() => {
    if (!path) return undefined;
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path).then(
      (data) => live && setState({ loading: false, data, error: null }),
      (error) => live && setState({ loading: false, data: null, error }),
    );
    return () => { live = false; };
  }, [path]);
  useEffect(() => load(), [load]);
  return { ...state, reload: load };
}
