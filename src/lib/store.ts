"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "./types";

const PREFIX = "caz-coach:";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("caz-coach-store", { detail: key }));
  } catch {
    /* storage full or blocked */
  }
}

/** localStorage-backed state, synced across components and tabs */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const onChange = (e: Event) => {
      const k = e instanceof CustomEvent ? e.detail : e instanceof StorageEvent ? e.key?.replace(PREFIX, "") : null;
      if (k === key) setValue(read(key, fallback));
    };
    window.addEventListener("caz-coach-store", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("caz-coach-store", onChange);
      window.removeEventListener("storage", onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === "function" ? (next as (p: T) => T)(read(key, fallback)) : next;
      write(key, v);
      setValue(v);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update, ready] as const;
}

export interface SavedSession {
  id: string;
  savedAt: string;
  session: Session;
}

export interface Player {
  id: string;
  name: string;
  position?: string;
  focus?: string;
  stars?: number;
}

/** date (YYYY-MM-DD) -> player ids present */
export type Attendance = Record<string, string[]>;

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
