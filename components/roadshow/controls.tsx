"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icon";
import { record, type Action } from "@/lib/usage";

const storageKey = "toolbox-favorites";
function snapshot(key: string) {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("toolboxchange", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("toolboxchange", update);
  };
}
export function useStoredSet(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => snapshot(key),
    () => "[]",
  );
  try {
    const parsed = JSON.parse(raw);
    return new Set<string>(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set<string>();
  }
}
export function useBookmarks() {
  return useStoredSet(storageKey);
}
export function storeSet(key: string, next: Set<string>) {
  localStorage.setItem(key, JSON.stringify([...next]));
  window.dispatchEvent(new Event("toolboxchange"));
}
export function Favorite({ slug, title, full = false }: { slug: string; title: string; full?: boolean }) {
  const saved = useBookmarks();
  const yes = saved.has(slug);
  const [error, setError] = useState(false);
  function toggle() {
    const next = new Set(saved);
    if (yes) next.delete(slug);
    else next.add(slug);
    try {
      storeSet(storageKey, next);
      void record(yes ? "unsave" : "save", slug);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <button
      className="favorite"
      onClick={toggle}
      aria-pressed={yes}
      title={yes ? "Remove from Saved" : "Save in this browser"}
      aria-label={(yes ? "Unsave " : "Save ") + title}
    >
      <Icon name="saved" size={19} />
      {error ? "Storage unavailable" : full && (yes ? "Saved" : "Save")}
    </button>
  );
}
export function Copy({
  value,
  label = "Copy link",
  metric = "copy_link",
}: {
  value?: string | (() => string);
  label?: string;
  metric?: Action;
}) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof value === "function" ? value() : (value ?? location.href));
      setStatus("Copied");
      void record(metric);
    } catch {
      setStatus("Copy unavailable");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1700);
  }
  return (
    <button className="copy" onClick={copy}>
      <Icon name={status === "Copied" ? "check" : "copy"} size={17} />
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}
