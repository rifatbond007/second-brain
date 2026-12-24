"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

export async function api<T>(path: string, init?: { method?: string; json?: unknown; body?: FormData }): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: init?.method ?? "GET",
      headers: init?.json === undefined ? undefined : { "Content-Type": "application/json" },
      body: init?.json === undefined ? init?.body : JSON.stringify(init.json),
    });
  } catch {
    throw new Error("Can't reach CareerPilot. Check your connection and that the app is running.");
  }
  if (!response.ok) {
    const detail = await response.json().then((b) => b.detail, () => null);
    if (typeof detail === "string") throw new Error(detail);
    if (Array.isArray(detail) && detail[0]?.msg) {
      throw new Error(`${String(detail[0].loc?.at(-1) ?? "Input").replaceAll("_", " ")}: ${detail[0].msg}`);
    }
    throw new Error("The backend isn't responding. Check that it is running on port 8000.");
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

/** Loads `path`, then loads it again 2 seconds after each answer while `keepPolling` says
 *  work is still running. Waiting for the answer keeps slow connections from piling up. */
export function useApi<T>(path: string, keepPolling?: (data: T) => boolean) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [version, setVersion] = useState(0);
  const shouldPoll = useEffectEvent((value: T) => keepPolling?.(value) ?? false);

  useEffect(() => {
    let active = true;
    let polling = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const value = await api<T>(path);
        if (!active) return;
        setData(value);
        setError(undefined);
        polling = shouldPoll(value);
      } catch (reason) {
        if (!active) return;
        setError((reason as Error).message);
      }
      if (polling) timer = setTimeout(load, 2000);
    };
    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload, setData };
}

/** Runs one action at a time and keeps its error for display. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, run };
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
