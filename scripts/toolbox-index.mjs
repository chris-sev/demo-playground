import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import matter from "gray-matter";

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
      const {
        title,
        oneLiner,
        topics,
        seeAlso,
        timeToStandUp,
        auth0Requirements,
        otherRequirements,
        stack,
        talkTrack,
        whenToUse,
        headcount,
        length,
        leadTime,
        goal,
        audience,
        timeToComplete,
        sample,
      } = data;
      return {
        path,
        title,
        oneLiner,
        topics,
        seeAlso,
        timeToStandUp,
        auth0Requirements,
        otherRequirements,
        stack,
        talkTrack,
        whenToUse,
        headcount,
        length,
        leadTime,
        goal,
        audience,
        timeToComplete,
        sample,
        content,
      };
    });
});
const cities = JSON.parse(readFileSync("content/people/cities.json", "utf8"));
for (const { city, slug, host, speaker, partner, sample } of cities.filter(
  (c) => !c.sample || cities.every((x) => x.sample),
)) {
  entries.push({
    path: "/people/" + slug,
    title: city,
    sample,
    oneLiner: [host, speaker, partner].join(", "),
    content: "Role guide only. Use the directory links on the city page if available.",
  });
}
mkdirSync("agent/lib", { recursive: true });
writeFileSync("agent/lib/catalog.json", JSON.stringify(entries));
