"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { State } from "./types";
import { DEFAULT_STATE, KEY } from "./utils";

type Ctx = {
  state: State;
  loaded: boolean;
  now: number;
  update: (fn: (draft: State) => void) => void;
  reset: (next: State) => void;
};
const TrackerCtx = createContext<Ctx | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    try {
      const x = localStorage.getItem(KEY);
      if (x) setState((s) => ({ ...s, ...JSON.parse(x) }));
    } catch {}
    setLoaded(true);
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, loaded]);

  const update = useCallback((fn: (d: State) => void) => {
    setState((prev) => { const next = structuredClone(prev); fn(next); return next; });
  }, []);
  const reset = useCallback((next: State) => setState(next), []);

  return <TrackerCtx.Provider value={{ state, loaded, now, update, reset }}>{children}</TrackerCtx.Provider>;
}

export function useTracker() {
  const c = useContext(TrackerCtx);
  if (!c) throw new Error("useTracker must be used inside <TrackerProvider>");
  return c;
}
