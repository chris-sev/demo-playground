export type Brief = { format: string; date: string; city: string; people: string };
export const blank: Brief = { format: "", date: "", city: "", people: "" };
export type Task = { offset: number; task: string; owner: string; source?: string };
export type PlanFormat = { slug: string; title: string; tasks: Task[]; related: string[]; size: string };
export type Turn = {
  question: string;
  answer: string;
  paths: string[];
  mode: "Eve" | "Playbook";
  notice?: string;
  planning?: boolean;
  block?: ReplyBlock | null;
};

export type ReplyBlock = {
  kind: "agenda" | "steps" | "budget" | "draft" | "command";
  title: string;
  items: { label: string; detail: string }[];
};

export function blockText(block: ReplyBlock) {
  const { kind, title, items } = block;
  if (kind === "draft" || kind === "command")
    return items.map((item) => item.detail).join(kind === "draft" ? "\n\n" : "\n");
  return [
    title,
    ...items.map(
      ({ label, detail }, i) =>
        (kind === "steps" ? i + 1 + ". " : "") + (label ? label + " — " : "") + detail,
    ),
  ].join("\n");
}

// These are lookup hints only. Asking about another format needn't change the event.
const intent: [RegExp, string][] = [
  [/hackathon|build day/i, "hackathon"],
  [/camp ai/i, "camp-ai"],
  [/dinner/i, "startup-dinner"],
  [/conference|booth/i, "third-party-conference"],
  [/webinar|livestream/i, "webinar"],
  [/workshop|hands.on lab/i, "workshop"],
  [/meet[ -]?up|dev night|demo night/i, "dev-night"],
];
export function formatHint(question: string, current: Brief) {
  return intent.find(([pattern]) => pattern.test(question))?.[1] || current.format;
}

// Use the same public paths in the pending UI and the agent's first model call.
export function sourcePaths(question: string, current: Brief, paths: string[]) {
  const format = formatHint(question, current);
  const words = (text: string) =>
    " " +
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim() +
    " ";
  const query = words(question);
  const people = /\b(contacts?|directory|partners?|hosts?|speakers?|who|staff|venue)\b/i.test(question);
  const matches = paths.filter((path) => {
    const [, kind, slug] = path.split("/");
    if (!slug) return false;
    if (kind === "people")
      return people && (query.includes(words(slug)) || words(current.city) === words(slug));
    return ["skills", "demos", "presentations"].includes(kind) && query.includes(words(slug));
  });
  if (!matches.some((path) => path.startsWith("/skills/")) && /\b(skills?|install|cursor)\b/i.test(question))
    matches.push(...paths.filter((path) => path.startsWith("/skills/")));
  if (/\b(decks?|slides?|presentations?)\b/i.test(question))
    matches.push(...paths.filter((path) => path.startsWith("/presentations/")));
  if (format) {
    matches.push("/playbooks/" + format, "/formats/" + format);
  }
  return [...new Set(matches)].filter((path) => paths.includes(path)).slice(0, 4);
}

// Only offer one-click copying for an exact installation line in a cited skill.
export function approvedCommand(block: ReplyBlock, installs: string[]) {
  if (block.kind !== "command" || block.items.length !== 1) return false;
  const command = block.items[0].detail;
  return !!command && installs.some((value) => value.split("\n").some((line) => line.trim() === command));
}

export function human(date: string) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
export function eventSummary(brief: Brief) {
  return [validDate(brief.date) && human(brief.date), brief.people && brief.people + " people"]
    .filter(Boolean)
    .join(" · ");
}

export function planningAnswer(title: string, brief: Brief) {
  if (validDate(brief.date)) return eventSummary(brief) + " · " + title + " playbook";
  const audience = brief.people ? "For " + brief.people + " people, I’d" : "I’d";
  return (
    audience +
    " start with the " +
    title +
    " playbook. " +
    "Want help with the venue or budget? If you have a date, I can build a timeline."
  );
}

// Shorthand prompts often omit "in", e.g. "meetup denver 50 people".
export function namedCity(text: string, cities: string[]) {
  const words = (value: string) =>
    " " +
    value
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim() +
    " ";
  const question = words(text);
  return cities.toSorted((a, b) => b.length - a.length).find((name) => question.includes(words(name)));
}
export const sources = [
  {
    title: "Accessible events · W3C",
    url: "https://www.w3.org/WAI/teach-advocate/accessible-presentations/",
  },
  {
    title: "Workshop checklist · The Carpentries",
    url: "https://docs.carpentries.org/topic_folders/hosts_instructors/hosts_instructors_checklist.html",
  },
];
export function dateString(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && dateString(new Date(value + "T12:00:00")) === value;
}
export function shift(date: string, offset: number) {
  const day = new Date(date + "T12:00:00");
  day.setDate(day.getDate() + offset);
  return dateString(day);
}

export function extractDate(text: string, today: string) {
  const iso = text.match(/\b\d{4}-\d\d-\d\d\b/)?.[0];
  if (iso) return validDate(iso) ? iso : "";
  const relative = text.match(
    /\b(\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (day|week)s?\b/i,
  );
  if (
    relative &&
    (/^\s*(in\s+)?$/i.test(text.slice(0, relative.index)) ||
      /\bin\s+$/i.test(text.slice(0, relative.index)) ||
      /from (now|today)/i.test(text))
  ) {
    const amount = /^\d+$/.test(relative[1])
      ? Number(relative[1])
      : "zero one two three four five six seven eight nine ten eleven twelve"
          .split(" ")
          .indexOf(relative[1].toLowerCase());
    return shift(today, amount * (relative[2].toLowerCase() === "week" ? 7 : 1));
  }
  if (/\btomorrow\b/i.test(text)) return shift(today, 1);
  if (/\bnext week\b/i.test(text)) return shift(today, 7);
  const weekday = text.match(/\bnext (sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
  if (weekday) {
    const day = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].indexOf(
      weekday[1].toLowerCase(),
    );
    const now = new Date(today + "T12:00:00").getDay();
    return shift(today, (day - now + 7) % 7 || 7);
  }
  const numeric = text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (numeric) {
    const date = numeric[3] + "-" + numeric[1].padStart(2, "0") + "-" + numeric[2].padStart(2, "0");
    return validDate(date) ? date : "";
  }
  const named = text.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i,
  );
  if (!named) return "";
  const month =
    "jan feb mar apr may jun jul aug sep oct nov dec".split(" ").indexOf(named[1].toLowerCase()) + 1;
  let year = Number(named[3] || today.slice(0, 4));
  const suffix = "-" + String(month).padStart(2, "0") + "-" + named[2].padStart(2, "0");
  if (!named[3] && year + suffix < today) year++;
  return validDate(year + suffix) ? year + suffix : "";
}

export function timeline(markdown: string): Task[] {
  const table = markdown.split(/^## Timeline\s*$/m)[1]?.split(/^## /m)[0];
  if (!table) return [];
  const tasks: Task[] = [];
  let when = "";
  for (const line of table.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((s) => s.replaceAll("**", "").trim());
    if (["When", "Task", "---"].includes(cells[0])) continue;
    // The conference playbook's initial table covers work before the 16-week deadline.
    if (cells.length === 2) {
      tasks.push({ offset: -113, task: cells[0] + " (before the 16-week mark)", owner: cells[1] });
      continue;
    }
    when = cells[0] || when;
    const relative = /^(?:T([-+]))?(\d+)(?: (day|week)s?)?/.exec(when);
    const offset = relative
      ? Number(relative[2]) * (relative[3] === "day" ? 1 : 7) * (relative[1] === "+" ? 1 : -1)
      : ({ "Day of": 0, "Day before": -1, After: 14, "Week of": -5 } as Record<string, number>)[when];
    if (offset === undefined) throw new Error("Unsupported timeline entry: " + when);
    const condition = when.match(/\(.+\)/)?.[0];
    tasks.push({ offset, task: cells[1] + (condition ? " " + condition : ""), owner: cells[2] });
  }
  return tasks;
}

// The model returns additions for this turn. A resource follow-up must never
// replace earlier assignments or break completion checks keyed by task text.
export function updateExtras(previous: Task[], additions: Task[], changedFormat: boolean) {
  const tasks = new Map((changedFormat ? [] : previous).map((item) => [item.task, item]));
  for (const item of additions) {
    const task = item.task.trim();
    if (task && (tasks.has(task) || tasks.size < 4)) {
      tasks.set(task, { ...item, task, source: "JessicAI" });
    }
  }
  return [...tasks.values()];
}

export function schedule(format: PlanFormat, extra: Task[] = []) {
  const tasks = [
    ...format.tasks,
    ...extra,
    {
      offset: -21,
      task: "Check access to the venue or meeting platform. Ask about accommodations at registration.",
      owner: "Host",
      source: "W3C",
    },
    {
      offset: -7,
      task: "Send accessible materials to participants and captioners in advance.",
      owner: "Speaker",
      source: "W3C",
    },
    {
      offset: -1,
      task: "Confirm roles with helpers and send joining instructions and any setup steps.",
      owner: "Host",
      source: "The Carpentries",
    },
  ];
  if (!tasks.some((t) => t.offset === 0))
    tasks.push({ offset: 0, task: "Run the event using the playbook’s day-of checklist.", owner: "Host" });
  if (!tasks.some((t) => t.offset > 0))
    tasks.push({
      offset: 1,
      task: "Thank the speakers and collect attendee feedback.",
      owner: "Host",
      source: "Suggested",
    });
  return tasks.sort((a, b) => a.offset - b.offset);
}
