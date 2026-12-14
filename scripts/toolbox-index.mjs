import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import matter from "gray-matter";
import { programs, formatInfo } from "../lib/formats.ts";

// Publish a closed corpus to the agent. Exclude drafts, staff URLs, and any private roster.
const entries = ["playbooks", "demos", "skills", "presentations"].flatMap((kind) => {
  const dir = "content/" + kind;
  const files = readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({
      path: "/" + kind + "/" + file.slice(0, -3),
      ...matter(readFileSync(dir + "/" + file, "utf8")),
    }))
    .filter((file) => !file.data.draft);
  return files
    .filter((file) => !file.data.sample || files.every((f) => f.data.sample))
    .map(({ path, data, content }) => {
      const fields = [
        "title",
        "oneLiner",
        "topics",
        "seeAlso",
        "timeToStandUp",
        "auth0Requirements",
        "otherRequirements",
        "stack",
        "talkTrack",
        "whenToUse",
        "headcount",
        "length",
        "leadTime",
        "goal",
        "audience",
        "timeToComplete",
        "sample",
        "size",
        "cadence",
        "repo",
        "resources",
        "seenAt",
        "architecture",
        "relatedRepos",
        "install",
        "stories",
      ];
      return {
        path,
        ...Object.fromEntries(fields.map((key) => [key, data[key]])),
        author: data.author?.name,
        content,
      };
    });
});
for (const book of entries.filter((entry) => entry.path.startsWith("/playbooks/"))) {
  const slug = book.path.split("/").at(-1);
  const info = formatInfo(slug);
  const agendas = (programs[slug] ?? []).map(([title, description, agenda]) => ({
    title,
    description,
    agenda,
  }));
  const demos = entries
    .filter(
      (entry) => entry.path.startsWith("/demos/") && book.seeAlso?.includes(entry.path.split("/").at(-1)),
    )
    .map((entry) => entry.path);
  entries.push({
    path: "/formats/" + slug,
    title: book.title + " options",
    oneLiner: [...agendas.map((a) => a.title), ...demos].join(", ") || book.oneLiner,
    playbook: book.path,
    headcount: info?.[1] || book.headcount,
    length: info?.[2] || book.length,
    leadTime: info?.[3] || book.leadTime,
    agendas,
    demos,
  });
}
const cities = JSON.parse(readFileSync("content/people/cities.json", "utf8"));
for (const { city, slug, host, speaker, partner, sample } of cities.filter(
  (c) => !c.sample || cities.every((x) => x.sample),
)) {
  entries.push({
    path: "/people/" + slug,
    title: city,
    sample,
    oneLiner: [host, speaker, partner].join(", "),
    host,
    speaker,
    partner,
    content:
      "Role guide only. The host welcomes attendees, the speaker leads the discussion and the partner can help with space, equipment and promotion. The city page has a copyable invitation. Use directory links there if available.",
  });
}
mkdirSync("agent/lib", { recursive: true });
entries.push(
  {
    path: "/resources",
    title: "Resources",
    oneLiner: "Search the Toolbox by keyword and filter by resource type.",
  },
  {
    path: "/saved",
    title: "Saved",
    oneLiner: "Bookmarks are stored in the current browser. JessicAI cannot see them.",
  },
  {
    path: "/submit",
    title: "Submit a resource",
    oneLiner:
      "Choose the GitHub issue template for a demo (repo, screenshots, setup), skill (installation and usage), or presentation (speaker notes and length). A maintainer reviews submissions.",
  },
  { path: "/learn", title: "Learn DevRel", oneLiner: "Coming in V2. No training courses are available yet." },
);
writeFileSync("agent/lib/catalog.json", JSON.stringify(entries));
