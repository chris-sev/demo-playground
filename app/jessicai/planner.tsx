"use client";
import { PendingReply, Reply, type Resources } from "./resources";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/roadshow/icon";
import { Prop } from "@/components/roadshow/motion";
import {
  blank,
  dateString,
  namedCity,
  eventSummary,
  planningAnswer,
  human,
  schedule,
  updateExtras,
  shift,
  sources,
  validDate,
  type Brief,
  type PlanFormat,
  type Task,
  type Turn,
} from "@/lib/plan";
import { record } from "@/lib/usage";

type Conversation = { turns: Turn[]; brief: Brief; session?: string; extra: Task[]; done: string[] };
const initial: Conversation = { turns: [], brief: blank, extra: [], done: [] };
const storage = "toolbox-planner-v1";
const examples = [
  "Plan a meetup for 50 developers in 6 weeks",
  "How do I request funding?",
  "Help me choose a talk",
];

export function Planner({
  formats,
  links,
  cities,
}: {
  formats: PlanFormat[];
  links: Resources;
  cities: string[];
}) {
  const [conversation, set] = useState<Conversation>(initial);
  const { turns, brief, done, extra } = conversation;
  const [input, type] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [today, setToday] = useState("");
  const editor = useRef<HTMLDialogElement>(null);
  const currentQuestion = useRef<HTMLParagraphElement>(null);
  const initialized = useRef(false);
  const format = formats.find((f) => f.slug === brief.format);
  const ready = format && validDate(brief.date);
  const tasks = ready
    ? schedule(format, extra).map((t) => ({ ...t, date: shift(brief.date, t.offset) }))
    : [];
  const late = tasks.filter((t) => t.date < today && !done.includes(t.task));
  function update(next: Conversation) {
    set(next);
    try {
      sessionStorage.setItem(storage, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }
  async function send(question: string, previous: Conversation) {
    if (!question || pending) return;
    type("");
    setPending(question);
    setError("");
    void record("ask_planner", "/jessicai");
    try {
      const res = await fetch("/api/jessicai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: previous.brief,
          question,
          today: dateString(),
          session: previous.session,
        }),
        referrerPolicy: "no-referrer",
      });
      if (!res.ok) throw Error();
      const response: Turn & { brief: Brief; extra: Task[]; session?: string } = await res.json();
      const { answer, mode, paths, planning, notice, block } = response;
      const changed = previous.brief.format !== response.brief.format;
      update({
        turns: [...previous.turns, { question, answer, mode, paths, planning, notice, block }],
        brief: response.brief,
        session: response.session,
        extra: updateExtras(previous.extra, response.extra, changed),
        done: changed ? [] : previous.done,
      });
      if (
        response.brief.date &&
        response.brief.format &&
        (changed || previous.brief.date !== response.brief.date)
      )
        void record("build_plan", "/jessicai");
    } catch {
      setError("Couldn’t reach the planner. Try again, or edit the event details directly.");
      type(question);
    } finally {
      setPending("");
    }
  }
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let saved = initial,
      question = "";
    try {
      const raw = sessionStorage.getItem(storage);
      if (raw) {
        saved = JSON.parse(raw);
        // Recover the city and reply layout for tabs opened before shorthand was supported.
        const last = saved.turns.at(-1);
        if (last?.mode === "Playbook" && last.planning === undefined) {
          last.planning = last.answer.startsWith("Start with the ");
          if (!saved.brief.city) saved.brief.city = namedCity(last.question, cities) ?? "";
        }
      }
      question = sessionStorage.getItem("toolbox-question") || "";
      sessionStorage.removeItem("toolbox-question");
    } catch {
      saved = initial;
    }
    queueMicrotask(() => {
      setToday(dateString());
      set(saved);
      if (question) void send(question, saved);
    });
    // This one-time transfer must not re-submit a turn on a subsequent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (turns.length + (pending ? 1 : 0) > 1)
      currentQuestion.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [turns.length, pending]);

  function edit(changes: Omit<Brief, "date">) {
    const next = { ...brief, ...changes };
    const reset = next.format !== brief.format;
    const selected = formats.find((f) => f.slug === next.format);
    const revised = turns.map((turn, i) => {
      if (i !== turns.length - 1 || !turn.planning || !selected) return turn;
      return {
        ...turn,
        answer: planningAnswer(selected.title, next),
        paths: reset ? ["/playbooks/" + selected.slug, "/formats/" + selected.slug] : turn.paths,
      };
    });
    update({
      ...conversation,
      turns: revised,
      brief: next,
      extra: reset ? [] : extra,
      done: reset ? [] : done,
    });
    if (next.date && next.format && reset) void record("build_plan");
  }
  function download() {
    if (!format) return;
    const text = [
      "# " +
        [format.title, brief.city, brief.people && brief.people + " attendees"].filter(Boolean).join(" · "),
      brief.date,
      "",
      location.origin + "/playbooks/" + format.slug,
      "",
      ...tasks.map(
        (t) =>
          "- [" +
          (done.includes(t.task) ? "x" : " ") +
          "] " +
          t.date +
          " · " +
          t.owner +
          " · " +
          t.task +
          (t.source ? " (" + t.source + ")" : ""),
      ),
      "",
      ...sources.map((s) => s.title + " " + s.url),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = format.slug + "-" + brief.date + ".md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    void record("export_plan");
  }
  const latest = turns.at(-1);
  const planning = format && (!latest || latest.planning);
  const meetup = format?.slug === "dev-night";
  const city = brief.city ? " in " + brief.city : "";
  let heading = latest ? "" : "What are you planning?";
  if (planning) heading = ready ? format.title + city : (meetup ? "Your meetup" : format.title) + city;
  const summary = eventSummary(brief);
  const playbook = "/playbooks/" + brief.format;
  const paths = planning
    ? [playbook, "/formats/" + format.slug, ...(latest?.paths.includes(playbook) ? latest.paths : [])]
    : (latest?.paths ?? []);
  const answer = planning
    ? planningAnswer(format.title, brief)
    : (latest?.answer ?? "Tell me about the event, or ask about funding, partners or talks.");

  function openEditor() {
    editor.current?.querySelector("form")?.reset();
    editor.current?.showModal();
  }

  return (
    <div className="planner">
      {turns.slice(0, pending ? turns.length : -1).map((turn, index) => (
        <div key={index} className="turn">
          <p className="question">{turn.question}</p>
          <small>JessicAI · {turn.mode === "Eve" ? "Eve" : "Playbook mode"}</small>
          <Reply answer={turn.answer} paths={turn.paths} links={links} block={turn.block} />
        </div>
      ))}
      {(pending || latest) && (
        <p ref={currentQuestion} className="question">
          {pending || latest?.question}
        </p>
      )}
      <div className="host" data-prop="jessicai">
        <Prop name="jessicai" reply={turns.length} />
        <h1>JessicAI</h1>
        <span>{pending || !latest ? "Event planner" : latest.mode === "Eve" ? "Eve" : "Playbook mode"}</span>
      </div>
      <section className="reply" aria-label="Latest reply" aria-live="polite">
        {!pending && latest?.notice && <small>{latest.notice}</small>}
        {!pending && heading && <h2>{heading}</h2>}
        {pending ? (
          <PendingReply question={pending} brief={brief} links={links} />
        ) : (
          <Reply answer={answer} paths={paths} links={links} block={latest?.block} />
        )}
      </section>
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input.trim(), conversation);
        }}
      >
        <textarea
          rows={1}
          aria-label="Message JessicAI"
          placeholder={latest || format ? "Reply to JessicAI…" : "Describe your event…"}
          maxLength={1200}
          value={input}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(input.trim(), conversation);
            }
          }}
        />
        <button aria-label="Send question" disabled={!input.trim() || !!pending}>
          <Icon name="arrow" />
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {storageError && <p role="alert">Browser storage unavailable. Download your plan before leaving.</p>}
      {!pending && (
        <div className="planner-actions">
          <button onClick={openEditor}>
            {format || brief.city || brief.people || brief.date ? "Edit details" : "Enter event details"}
          </button>
          {(latest || format) && (
            <button
              onClick={() => {
                if (confirm("Clear this conversation and event plan?")) {
                  update(initial);
                  type("");
                  setError("");
                }
              }}
            >
              Start over
            </button>
          )}
        </div>
      )}
      {!latest && !pending && !format && (
        <div className="ideas">
          {examples.map((q) => (
            <button key={q} onClick={() => send(q, conversation)}>
              {q}
              <Icon name="arrow" size={16} />
            </button>
          ))}
        </div>
      )}
      {ready && (
        <section id="workback" aria-label="Event timeline">
          <div className="plan-title">
            <div>
              <h2>{planning ? "Your timeline" : format.title + city}</h2>
              <p>
                {!planning && summary + " · "}
                {tasks.filter((t) => done.includes(t.task)).length} of {tasks.length} tasks done
              </p>
            </div>
            <button onClick={download} disabled={!!pending}>
              <Icon name="download" size={17} />
              Download plan
            </button>
          </div>
          {late.length > 0 && (
            <p className="late">
              {late.length} suggested {late.length === 1 ? "deadline has" : "deadlines have"} passed. Review{" "}
              {late.length === 1 ? "this" : "these"} first.
            </p>
          )}
          <div className="tasklist">
            {tasks.map((t, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  disabled={!!pending}
                  checked={done.includes(t.task)}
                  onChange={(e) => {
                    update({
                      ...conversation,
                      done: e.target.checked ? [...done, t.task] : done.filter((s) => s !== t.task),
                    });
                    if (e.target.checked) void record("check_task");
                  }}
                />
                <span>
                  <small>
                    {human(t.date)} · {t.owner}
                    {t.source && " · " + t.source}
                  </small>
                  {t.task}
                </span>
              </label>
            ))}
          </div>
          <div className="refs">
            {sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                {s.title}
                <Icon name="out" size={14} />
              </a>
            ))}
          </div>
        </section>
      )}
      <p className="fineprint">
        Inspired by Jessica Quick. Confirm spending with DevRel. Keep private details out of chat.
      </p>
      <dialog className="event-editor" ref={editor} aria-labelledby="brief-title">
        <form
          method="dialog"
          onSubmit={(e) => {
            const data = new FormData(e.currentTarget);
            edit({
              format: String(data.get("format")),
              city: String(data.get("city")).trim(),
              people: String(data.get("people")),
            });
            setError("");
          }}
        >
          <div className="plan-title">
            <h2 id="brief-title">Event details</h2>
            <button type="button" aria-label="Close" onClick={() => editor.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <fieldset className="brief">
            <label>
              Format
              <select name="format" defaultValue={brief.format} required key={brief.format}>
                <option value="">Choose a format</option>
                {formats.map((f) => (
                  <option key={f.slug} value={f.slug}>
                    {f.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              City
              <input name="city" defaultValue={brief.city} maxLength={80} placeholder="e.g. Denver" />
            </label>
            <label>
              Attendees
              <input
                name="people"
                inputMode="numeric"
                pattern="[0-9]{1,5}"
                maxLength={5}
                defaultValue={brief.people}
                placeholder="e.g. 50"
              />
            </label>
          </fieldset>
          <button className="primary">Save details</button>
        </form>
      </dialog>
    </div>
  );
}
