"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type OnlineStatus = "connecting" | "connected" | "error";
type OnlineUsersState = { count: number; status: OnlineStatus; error: string | null };

const SESSION_KEY = "office-time-tracker-online-session";
const CHANNEL_NAME = "online-users";

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function getSessionId() {
  const getOrCreate = () => {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (saved) return saved;

    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(SESSION_KEY, id);
    return id;
  };
  return navigator.locks
    ? navigator.locks.request(SESSION_KEY, getOrCreate)
    : Promise.resolve(getOrCreate());
}

export function useOnlineUsers(): OnlineUsersState {
  const [state, setState] = useState<OnlineUsersState>({
    count: 0,
    status: "connecting",
    error: null,
  });

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
      || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!url || !key) {
      setState({
        count: 0,
        status: "error",
        error: "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable the online counter.",
      });
      return;
    }
    if (!isHttpUrl(url)) {
      setState({
        count: 0,
        status: "error",
        error: "NEXT_PUBLIC_SUPABASE_URL must be a valid HTTP or HTTPS Supabase project URL.",
      });
      return;
    }

    let active = true;
    let removeChannel: (() => void) | null = null;
    void (async () => {
      try {
        const sessionId = await getSessionId();
        if (!active) return;
        const client = createClient(url, key);
        const channel = client.channel(CHANNEL_NAME, { config: { presence: { key: sessionId } } });

        const updateCount = () => {
          if (active) setState((current) => ({ ...current, count: Object.keys(channel.presenceState()).length }));
        };

        channel.on("presence", { event: "sync" }, updateCount);
        channel.on("presence", { event: "join" }, updateCount);
        channel.on("presence", { event: "leave" }, updateCount);
        channel.subscribe((status, error) => {
          if (!active) return;
          if (status === "SUBSCRIBED") {
            void channel.track({ online_at: new Date().toISOString() }).then((result) => {
              if (!active) return;
              if (result !== "ok") {
                setState({
                  count: 0,
                  status: "error",
                  error: `Unable to register online presence (${result}).`,
                });
                return;
              }
              setState({ count: Object.keys(channel.presenceState()).length, status: "connected", error: null });
            }).catch((trackError: unknown) => {
              if (!active) return;
              setState({
                count: 0,
                status: "error",
                error: trackError instanceof Error ? trackError.message : "Unable to register online presence.",
              });
            });
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setState({
              count: 0,
              status: "error",
              error: error?.message ?? `Supabase Realtime connection ${status.toLowerCase()}.`,
            });
          }
        });

        removeChannel = () => {
          void client.removeChannel(channel).catch((removeError: unknown) => {
            console.error("Failed to remove online users channel.", removeError);
          });
        };
      } catch (error: unknown) {
        if (!active) return;
        setState({
          count: 0,
          status: "error",
          error: error instanceof Error ? error.message : "Unable to initialize the online counter.",
        });
      }
    })();

    return () => {
      active = false;
      removeChannel?.();
    };
  }, []);

  return state;
}
