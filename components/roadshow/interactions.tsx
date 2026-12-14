"use client";
import Image from "next/image";
import { useState, useRef, type ReactNode } from "react";
import type { Screenshot, SkillInstall } from "@/lib/types";
import { Icon } from "./icon";
import { record } from "@/lib/usage";
import { Copy, storeSet, useStoredSet } from "./controls";

export function Gallery({ shots }: { shots: Screenshot[] }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = shots[active];
  const picture = <Image src={current.src} alt={current.label} width={1280} height={800} unoptimized />;
  return (
    <>
      <div className="gallery">
        <button
          className="expand"
          onClick={() => dialog.current?.showModal()}
          aria-label="Enlarge screenshot"
        >
          {picture}
        </button>
        {shots.length > 1 && (
          <div>
            {shots.map((s, n) => (
              <button
                key={s.src}
                aria-label={"Screenshot " + (n + 1) + " – " + s.label}
                aria-pressed={n === active}
                onClick={() => setActive(n)}
              >
                {n + 1}
              </button>
            ))}
          </div>
        )}
      </div>
      <dialog
        className="preview"
        aria-label="Screenshot preview"
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setActive((active + shots.length - 1) % shots.length);
          if (e.key === "ArrowRight") setActive((active + 1) % shots.length);
        }}
      >
        <div>
          {current.label}
          <button aria-label="Close preview" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        {picture}
      </dialog>
    </>
  );
}
const agents = { cursor: "Cursor", claude: "Claude Code", chatgpt: "ChatGPT / Codex", any: "Other agents" };
export function Installer({ install }: { install: SkillInstall }) {
  const keys = (Object.keys(agents) as (keyof SkillInstall)[]).filter((k) => install[k]);
  const [active, setActive] = useState(keys[0]);
  if (!active) return <p>See the repository for installation steps.</p>;
  return (
    <div className="installer">
      <div className="filters">
        {keys.map((k) => (
          <button key={k} aria-pressed={active === k} onClick={() => setActive(k)}>
            {agents[k]}
          </button>
        ))}
      </div>
      <div key={active}>
        {install[active]
          .trim()
          .split(/\n\s*\n/)
          .map((part, j) =>
            /^(npx |claude |\/plugin )/.test(part) ? (
              <div key={j} className="command">
                <pre>{part}</pre>
                <Copy value={part} label="Copy" metric="copy_install" />
              </div>
            ) : (
              <p key={j}>{part}</p>
            ),
          )}
      </div>
    </div>
  );
}
export function Contents({ headings }: { headings: string[] }) {
  function jump(n: number) {
    const node = document.getElementById("part-" + n);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView();
  }
  return (
    <aside>
      <strong>On this page</strong>
      {headings.map((h, n) => (
        <button key={n} onClick={() => jump(n)}>
          {h}
        </button>
      ))}
      <label className="jump">
        <Icon name="list" size={17} />
        <select value="" aria-label="Jump to section" onChange={(e) => jump(Number(e.target.value))}>
          <option value="" disabled>
            On this page
          </option>
          {headings.map((h, n) => (
            <option key={n} value={n}>
              {h}
            </option>
          ))}
        </select>
        <Icon name="down" size={17} />
      </label>
    </aside>
  );
}
export function Rehearse({ slides }: { slides: ReactNode[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  function go(step: number) {
    if (index + step >= slides.length) {
      void record("finish_rehearsal");
      dialog.current?.close();
    } else setIndex(Math.max(0, index + step));
  }
  return (
    <>
      <button
        className="primary"
        onClick={() => {
          setIndex(0);
          void record("rehearse");
          dialog.current?.showModal();
        }}
      >
        Rehearse talk <Icon name="presentations" size={18} />
      </button>
      <dialog
        ref={dialog}
        className="rehearsal"
        aria-label="Speaker rehearsal"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        <div>
          <span>
            Speaker notes · {index + 1} / {slides.length}
          </span>
          <button aria-label="Close rehearsal" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <section aria-live="polite">{slides[index]}</section>
        <div>
          <button disabled={!index} onClick={() => go(-1)}>
            <Icon name="back" /> Back
          </button>
          <button data-slide="1" onClick={() => go(1)}>
            {index === slides.length - 1 ? "Finish" : "Next"}
            <Icon name={index === slides.length - 1 ? "check" : "arrow"} />
          </button>
        </div>
      </dialog>
    </>
  );
}
export function Task({ group, task, initial }: { group: string; task: string; initial: boolean }) {
  const key = "toolbox-checklist:" + group;
  const changes = useStoredSet(key);
  const [error, setError] = useState(false);
  function toggle() {
    const next = new Set(changes);
    if (next.has(task)) next.delete(task);
    else next.add(task);
    try {
      storeSet(key, next);
      if (next.has(task) !== initial) void record("check_task");
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <input type="checkbox" checked={changes.has(task) !== initial} onChange={toggle} />
      {error && <span role="alert">Browser storage unavailable</span>}
    </>
  );
}

export function ChecklistStatus({ slug }: { slug: string }) {
  const key = "toolbox-checklist:" + slug;
  const changes = useStoredSet(key);
  const [error, setError] = useState(false);
  function reset() {
    if (!window.confirm("Reset this playbook’s checklist in this browser?")) return;
    try {
      storeSet(key, new Set());
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="checklist-status">
      Checklist progress stays in this browser.
      {changes.size > 0 && <button onClick={reset}>Reset checklist</button>}
      {error && <span role="alert">Couldn’t reset checklist</span>}
    </div>
  );
}
