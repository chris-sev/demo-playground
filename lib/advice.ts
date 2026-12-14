import { getPlaybooks } from "./content";
import { entries } from "./roadshow";
import { searchEntries } from "./search";
import { planningAnswer, namedCity, extractDate, timeline, type Brief, type PlanFormat } from "./plan";

export function formats(): PlanFormat[] {
  return getPlaybooks()
    .filter((p) => !p.draft)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      tasks: timeline(p.body),
      size: p.headcount,
      related: p.seeAlso,
    }));
}
const intent: [RegExp, string][] = [
  [/hackathon|build day/i, "hackathon"],
  [/camp ai/i, "camp-ai"],
  [/dinner/i, "startup-dinner"],
  [/conference|booth/i, "third-party-conference"],
  [/webinar|livestream/i, "webinar"],
  [/workshop|hands.on lab/i, "workshop"],
  [/meet[ -]?up|dev night|demo night/i, "dev-night"],
];
export function guide(question: string, current: Brief, today: string) {
  const format = intent.find(([pattern]) => pattern.test(question))?.[1] || current.format;
  const all = entries();
  const city =
    namedCity(
      question,
      all.filter((i) => i.kind === "city").map((i) => i.title),
    ) ??
    question.match(
      /\bin\s+([\p{L}.'-]+(?:\s+[\p{L}.'-]+){0,3}?)(?=[,.!?]|$|\s+(?:on|for|with|in|at|next|this|and|about|by)\b)/iu,
    )?.[1];
  const people = question.match(
    /\b(\d{1,5})\s*(?:developers?|people|attendees?|guests?|engineers?|participants?|builders?)\b/i,
  )?.[1];
  const brief = {
    format,
    date: extractDate(question, today) || current.date,
    city:
      city &&
      !/^(a|the|my|person|advance|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(
        city,
      )
        ? city
        : current.city,
    people: people || question.match(/\bfor (\d{1,5})(?:[.!?,]|$)/i)?.[1] || current.people,
  };
  if (/\b(weeks?|days?|months?)$/i.test(brief.city)) brief.city = current.city;
  const item = formats().find((i) => i.slug === format);
  const paths = item ? ["/playbooks/" + item.slug] : [];
  const related = all.filter((i) => i.kind === "demo" && item?.related.includes(i.slug));
  let planning = false;
  let answer = "Choose an event format or ask about a talk, funding, partners or demos.";
  if (/money|fund|budget|cost|spend|pay for|sponsor/i.test(question)) {
    answer =
      "Send your DevRel contact the goal, city, audience size and a cost breakdown. Include the venue and date if you know them. Get approval before you spend anything. This tool can’t approve funding.";
    if (format === "dev-night")
      answer +=
        " The Dev Night playbook calls for a free room and about $10 per person for food, up to $1,000 per night.";
    if (!item) paths.push("/playbooks");
  } else if (/speaker|partner|venue|host(s)? in /i.test(question)) {
    answer =
      "Ask a local host or developer community for a room and a technical speaker. Share your audience, time commitment and any dates you have in mind. The city guides include an invitation you can copy. Sample cities have no live contacts.";
    const cityGuide = all.find(
      (i) => i.kind === "city" && i.title.toLowerCase() === brief.city.toLowerCase(),
    );
    paths.unshift(cityGuide?.href || "/people");
  } else if (/present|talk|slides|deck/i.test(question)) {
    answer =
      "Open a talk outline, check the linked demo’s setup time, then rehearse the speaker notes. Prepare a recording for unreliable Wi-Fi. Sample talks have no slide deck.";
    paths.unshift(
      "/presentations",
      ...all
        .filter((i) => i.kind === "presentation")
        .slice(0, 2)
        .map((i) => i.href),
    );
  } else if (/demo|skill|jwt|ciba|token vault|mcp|fga/i.test(question)) {
    const term = question.match(/jwt|ciba|token vault|mcp|fga|skill/i)?.[0] || "demo";
    const hits = searchEntries(
      all.filter((i) => i.kind === "skill" || i.kind === "demo"),
      term,
    );
    const picks = term === "demo" && related.length ? related : hits.slice(0, 3);
    paths.unshift(...picks.map((i) => i.href));
    answer =
      "Check the prerequisites and setup instructions before choosing. Rehearse with test data and prepare a backup.";
  } else if (
    item &&
    !brief.date &&
    /no date|not sure|don['’]t (have|know)|haven['’]t|undecided|unsure|tbd|not yet|flexible|date yet/i.test(
      question,
    )
  ) {
    answer =
      "We can leave the date open. Start with the " +
      item.title +
      " playbook and choose what you want attendees to learn. " +
      (format === "dev-night"
        ? "Then ask a local host about a free room" +
          (brief.people ? " for " + brief.people + " people" : "") +
          ". "
        : "") +
      "I can add deadlines when you have a date.";
    paths.push("/formats/" + item.slug);
  } else if (item) {
    planning = true;
    paths.push("/formats/" + item.slug, ...related.slice(0, 2).map((i) => i.href));
    answer = planningAnswer(item.title, brief);
  }
  return { brief, answer, planning, paths: [...new Set(paths)], extra: [] };
}
