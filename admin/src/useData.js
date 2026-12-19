import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './lib.js';

// Loads an API path and re-loads when it changes. Keeps loading, error and data separate so
// "no data yet", "permission missing" and "failed" can each be shown differently.
// - Only the latest request may update the state: a slow earlier response can't overwrite a newer one (audit COD-032).
// - Data stays on screen while it reloads; `loading` with `data` set means "refreshing".
// - A failed reload of the same path keeps the data and reports `refreshError` instead of replacing the page (COD-033).
export function useData(path) {
  const [state, setState] = useState({ loading: true, data: null, error: null, refreshError: null, path: null });
  const seq = useRef(0);
  const load = useCallback(() => {
    if (!path) return;
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path).then(
      (data) => id === seq.current && setState({ loading: false, data, error: null, refreshError: null, path }),
      (error) => id === seq.current && setState((s) => (s.data && s.path === path
        ? { ...s, loading: false, refreshError: error }
        : { loading: false, data: null, error, refreshError: null, path })),
    );
  }, [path]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => () => { seq.current++; }, []); // ignore responses after unmount
  return { loading: state.loading, data: state.data, error: state.error, refreshError: state.refreshError, reload: load };
}

// A short status message ("Saved.", "Re-checked /x.") that clears itself after a while, so an old result isn't
// mistaken for the outcome of a later action.
export function useFlash(ms = 10_000) {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => setMsg(null), ms);
    return () => clearTimeout(t);
  }, [msg, ms]);
  return [msg, setMsg];
}
