"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TOPICS, TOPIC_LABELS, isTopic } from "@/lib/topics";
import type { Entry, events } from "@/lib/roadshow";
import { Prop, ObjectView } from "./motion";
import { Copy, Favorite, useBookmarks } from "./controls";
import { resourceLabel as label, searchEntries } from "@/lib/search";
import { Icon } from "./icon";
import { record } from "@/lib/usage";

const categories = {
  demos: [
    "Demos",
    "Working apps and workshops",
    "Find a runnable app or a workshop to teach.",
    "Search demos, stacks or topics",
    "Demos and workshops",
  ],
  playbooks: ["Playbooks", "Event plans and checklists", "", "", "Event playbooks"],
  presentations: [
    "Presentations",
    "Talks and speaker notes",
    "Rehearse a talk with a working demo. Staff slide decks require sign-in.",
    "Search presentations",
    "Talk outlines",
  ],
  skills: [
    "Skills",
    "Install guides for coding agents",
    "Pick an Auth0 skill and copy the install command for your coding agent.",
    "Search skills or agents",
    "Agent skills",
  ],
  people: [
    "People & partners",
    "Local hosts and partners",
    "Find local roles and partners by city. Contact details stay in the staff directory.",
    "Search cities or roles",
    "Cities",
  ],
  learn: ["Learn DevRel", "Coming in V2", "", "", ""],
  saved: [
    "Saved",
    "",
    "Keep a playbook, talk and demo together for your event. Saved items stay in this browser.",
    "Search saved resources",
    "Bookmarks",
  ],
};
const group = {
  demo: "demos",
  skill: "skills",
  presentation: "presentations",
  playbook: "playbooks",
  city: "people",
} as const;
export function Rows({ items }: { items: Entry[] }) {
  return (
    <div className="rows">
      {items.map((i) => (
        <div className="row" key={i.href}>
          <Link href={i.href} prefetch={false} data-action="result_open" data-resource={i.href}>
            {i.thumbnail ? (
              <Image className="thumb" src={i.thumbnail} alt="" width={210} height={136} unoptimized />
            ) : (
              <span className="art" hidden />
            )}
            <div>
              <h3>{i.title}</h3>
              <p>{i.oneLiner}</p>
            </div>
            <span className="kind">
              <Icon name={group[i.kind]} size={17} />
              {i.sample ? (i.kind === "city" ? "Sample city" : "Sample talk") : label(i)}
            </span>
            <span className="time">
              {i.kind === "demo" && i.timeToStandUp && !/workshop/i.test(i.timeToStandUp) ? "Setup · " : ""}
              {i.timeToStandUp}
            </span>
          </Link>
          <Favorite slug={i.href} title={i.title} />
        </div>
      ))}
    </div>
  );
}
function Filters({
  choices,
  current,
  select,
}: {
  choices: string[];
  current: string;
  select: (v: string) => void;
}) {
  return (
    <div className="filters">
      {choices.map((f) => (
        <button key={f} aria-pressed={current === f} onClick={() => select(f)}>
          {f}
        </button>
      ))}
    </div>
  );
}
export function EventGrid({ items, home = false }: { items: ReturnType<typeof events>; home?: boolean }) {
  const buckets: Record<string, string> = {
    "dev-night": "Meetups",
    workshop: "Hands-on",
    hackathon: "Hands-on",
    "camp-ai": "Meetups",
    "startup-dinner": "Meetups",
    webinar: "Online",
  };
  const [filter, set] = useState("All formats");
  const Title = home ? "h2" : "h1";
  return (
    <section id="formats" tabIndex={-1}>
      <div className="section-title">
        <Title>Pick an event format</Title>
        <Filters choices={["All formats", "Meetups", "Hands-on", "Online"]} current={filter} select={set} />
      </div>
      <div className="format-grid">
        {items
          .filter((i) => filter === "All formats" || filter === buckets[i.slug])
          .map((i) => (
            <Link key={i.slug} href={"/formats/" + i.slug} className="format" data-prop={i.art}>
              <Prop name={i.art} />
              <h3>
                {i.title}
                <Icon name="out" size={19} />
              </h3>
              <span className="meta">
                {i.size}
                <span>{i.duration}</span>
              </span>
            </Link>
          ))}
      </div>
    </section>
  );
}
function Collections() {
  return (
    <section className="format-grid collections" aria-label="Resource categories">
      {(["demos", "playbooks", "presentations", "skills", "people", "learn"] as const).map((k) => (
        <Link className="format" href={"/" + k} data-prop={k} key={k}>
          <Prop name={k} />
          <h3>
            {categories[k][0]}
            <Icon name="out" size={19} />
          </h3>
          <span className="meta">{categories[k][1]}</span>
        </Link>
      ))}
    </section>
  );
}
function watchFilters(fn: () => void) {
  window.addEventListener("popstate", fn);
  window.addEventListener("catalogchange", fn);
  return () => {
    window.removeEventListener("popstate", fn);
    window.removeEventListener("catalogchange", fn);
  };
}
function changeFilters(changes: Partial<Record<"q" | "topic" | "kind" | "type", string>>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  // Avoid a browser history entry for every keystroke.
  if ("q" in changes) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
  window.dispatchEvent(new Event("catalogchange"));
  if (!("q" in changes)) {
    requestAnimationFrame(() => {
      const results = document.getElementById("results");
      if (
        results &&
        (results.getBoundingClientRect().top < 0 ||
          results.getBoundingClientRect().top > window.innerHeight * 0.6)
      ) {
        results.scrollIntoView({ behavior: "instant" });
      }
    });
  }
}
export function Catalog({
  items,
  section,
}: {
  items: Entry[];
  section: "resources" | "demos" | "skills" | "presentations" | "people" | "saved";
}) {
  const all = section === "resources";
  const saved = section === "saved";
  const [title, , intro, prompt, listName] = all
    ? ["Resources", "", "", "Search the toolbox", "All resources"]
    : categories[section];
  const params = new URLSearchParams(
    useSyncExternalStore(
      watchFilters,
      () => location.search,
      () => "",
    ),
  );
  const q = params.get("q") ?? "";
  const category = params.get("kind") ?? "";
  const kind = (all || saved) && Object.hasOwn(group, category) ? category : "";
  const filter = params.get("type");
  const type = section === "demos" && (filter === "Demos" || filter === "Workshops") ? filter : "All";
  const topic = section === "people" ? "" : (params.get("topic") ?? "");
  const bookmarks = useBookmarks();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && document.activeElement !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === input.current) changeFilters({ q: "" });
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const query = q.toLowerCase().trim();
  const available = saved ? items.filter((i) => bookmarks.has(i.href)) : items;
  const results = searchEntries(
    available.filter(
      (i) =>
        (!kind || i.kind === kind) &&
        (!isTopic(topic) || i.topics.includes(topic)) &&
        (type === "All" || label(i) + "s" === type),
    ),
    query,
  );
  useEffect(() => {
    if (!query) return;
    const timer = setTimeout(() => void record(results.length ? "search_results" : "search_empty"), 750);
    return () => clearTimeout(timer);
  }, [query, results.length]);
  const search = (
    <label className="search">
      <Icon name="search" size={22} />
      <input
        type="search"
        aria-label={prompt}
        ref={input}
        placeholder={prompt}
        value={q}
        onChange={(e) => changeFilters({ q: e.target.value })}
      />
      <kbd>/</kbd>
    </label>
  );
  const examples = items.length > 0 && items.every((i) => i.sample);
  const description =
    section === "people" && examples
      ? "Plan who to invite in each city. These are sample roles, with no live contact details."
      : section === "presentations" && examples
        ? "Rehearse a sample talk with a working demo. Staff decks haven’t been added yet."
        : intro;
  return (
    <>
      {all ? (
        <>
          <section className="library-top">
            <h1>Resources</h1>
            {search}
          </section>
          {!query && !isTopic(topic) && !kind && <Collections />}
        </>
      ) : (
        <section className="format-head directory">
          <div>
            <Link className="back" href="/resources">
              <Icon name="back" size={17} /> Resources
            </Link>
            <h1>{title}</h1>
            <p>{description}</p>
            {(!saved || available.length > 0) && search}
          </div>
          <ObjectView name={section} />
        </section>
      )}
      <section id="results" aria-live="polite">
        {saved && !available.length ? (
          <p className="empty">
            Select the bookmark beside a resource to save it here.{" "}
            <Link href="/resources">Browse resources →</Link>
          </p>
        ) : (
          <>
            <div className="section-title">
              <h2>
                {query ? "Search results" : listName} <span>{results.length}</span>
              </h2>
              {section === "demos" && (
                <Filters
                  current={type}
                  choices={["All", "Demos", "Workshops"]}
                  select={(value) => changeFilters({ type: value === "All" ? "" : value })}
                />
              )}
              {(all || saved) && (
                <label className="filter">
                  <Icon name="filter" size={17} />
                  <select
                    aria-label="Filter by category"
                    value={kind}
                    onChange={(e) => {
                      void record("filter");
                      changeFilters({ kind: e.target.value });
                    }}
                  >
                    <option value="">All categories</option>
                    {Object.entries(group).map(([key, k]) => (
                      <option value={key} key={key}>
                        {categories[k][0]}
                      </option>
                    ))}
                  </select>
                  <Icon name="down" size={16} />
                </label>
              )}
            </div>
            {section !== "people" && (
              <div className="topics">
                {TOPICS.filter((t) => t === topic || available.some((i) => i.topics.includes(t))).map((t) => (
                  <button
                    key={t}
                    onClick={() => changeFilters({ topic: t === topic ? "" : t })}
                    aria-pressed={t === topic}
                  >
                    {TOPIC_LABELS[t]}
                    {t === topic ? " ×" : ""}
                  </button>
                ))}
              </div>
            )}
            {results.length ? (
              <>
                {saved && (
                  <div className="shortlist">
                    <Copy
                      metric="copy_list"
                      key={results.map((item) => item.href).join(",")}
                      label={
                        results.length === 1 ? "Copy resource link" : "Copy " + results.length + " links"
                      }
                      value={() =>
                        results
                          .map(
                            (item) =>
                              item.title +
                              (item.sample ? " (sample)" : "") +
                              "\n" +
                              new URL(item.href, location.origin).href,
                          )
                          .join("\n\n")
                      }
                    />
                  </div>
                )}
                <Rows items={results} />
              </>
            ) : (
              <div className="empty">
                <p>No matches{query ? " for “" + q.trim() + "”" : ""}.</p>
                <button
                  onClick={() => {
                    changeFilters({ q: "", kind: "", type: "", topic: "" });
                    input.current?.focus();
                  }}
                >
                  Clear search and filters
                </button>
                {!all && query && (
                  <Link href={"/resources?q=" + encodeURIComponent(q.trim())}>Search all resources →</Link>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
