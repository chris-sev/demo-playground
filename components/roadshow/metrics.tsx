"use client";
import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { record, type Action } from "@/lib/usage";
import { Icon } from "./icon";

export function Metrics() {
  const path = usePathname();
  const last = useRef("");
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    if (path !== "/stats") void record("view", path);
  }, [path]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const target = e.target.closest<HTMLElement>("[data-action]");
      const action = target?.dataset.action;
      if (action) void record(action as Action, target?.dataset.resource);
      else if (e.target.closest(".plans summary") && !e.target.closest("details[open]"))
        void record("open_agenda");
      else if (e.target.closest(".topics button,.filters button")) void record("filter");
      else if (e.target.closest(".submission")) void record("submit_click");
      else if (e.target.closest(".reading article a[target]") && location.pathname.startsWith("/people/"))
        void record("open_directory");
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  if (path === "/stats") return null;
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        url.search = "";
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}

const ratings = [
  ["helpful", "😊", "Worked well"],
  ["partial", "😐", "Partly"],
  ["blocked", "😕", "Got stuck"],
] as const;

export function Feedback({ path }: { path: string }) {
  const playbook = path.startsWith("/playbooks/");
  const [status, setStatus] = useState<"ready" | "posting" | "sent" | "error">("ready");
  const busy = useRef(false);
  const key = "toolbox-feedback:" + path;
  useEffect(() => {
    try {
      if (localStorage.getItem(key)) queueMicrotask(() => setStatus("sent"));
    } catch {}
  }, [key]);
  async function rate(action: Action) {
    if (busy.current) return;
    busy.current = true;
    if (await record(action, path)) {
      try {
        localStorage.setItem(key, action);
      } catch {}
      setStatus("sent");
    } else {
      busy.current = false;
      setStatus("error");
    }
  }
  return (
    <section className="feedback" aria-label="Download and feedback">
      <a className="download" href={"/download" + path} data-action="download" download>
        <Icon name="download" size={18} />
        Download {playbook ? "playbook" : "setup"} <small>.md</small>
      </a>
      <div aria-live="polite">
        {status === "sent" ? (
          <span>Thanks for sharing how it went.</span>
        ) : (
          <>
            <strong>{playbook ? "Used this playbook?" : "Tried this demo?"}</strong>
            <div className="reactions">
              {ratings.map(([action, emoji, text]) => (
                <button
                  key={action}
                  disabled={status === "posting"}
                  onClick={() => {
                    setStatus("posting");
                    void rate(action);
                  }}
                >
                  <span aria-hidden="true">{emoji}</span>
                  {text}
                </button>
              ))}
            </div>
            {status === "error" && <span role="alert">Couldn’t send. Try again.</span>}
          </>
        )}
      </div>
    </section>
  );
}
