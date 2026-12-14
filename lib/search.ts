import type { Entry } from "./roadshow";
import { TOPIC_LABELS } from "./topics";

export function resourceLabel(item: Entry) {
  if (item.kind === "demo" && (item.slug.includes("workshop") || item.slug === "anna-dog-grooming-mcp")) {
    return "Workshop";
  }
  return {
    demo: "Demo",
    skill: "Skill",
    presentation: "Presentation",
    playbook: "Playbook",
    city: "City guide",
  }[item.kind];
}

const aliases: Record<Entry["kind"], string> = {
  city: "people partner speaker host directory city cities venue",
  presentation: "talk slide deck speaker notes rehearsal",
  demo: "demo example",
  playbook: "event plan agenda checklist",
  skill: "agent installation",
};

function words(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .replace(/['’]/g, "")
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

// All terms must match, but they can come from different fields and in any order.
export function searchEntries(items: Entry[], query: string) {
  if (!query.trim()) return items;
  const input = words(query);
  const terms =
    input.length === 1
      ? input
      : input.filter((term) => !["a", "an", "the", "for", "in", "on", "to", "give"].includes(term));
  if (!terms.length) return [];
  return items
    .flatMap((item) => {
      const title = words(item.title);
      const category = words([resourceLabel(item), aliases[item.kind]].join(" "));
      const keywords = words((item.keywords ?? []).join(" "));
      const description = words(
        [item.oneLiner, item.slug, ...item.topics.map((t) => TOPIC_LABELS[t])].join(" "),
      );
      let score = 0;
      for (const term of terms) {
        const matches = (word: string) => word.startsWith(term) || word + "s" === term;
        const exact = (word: string) => word === term || word + "s" === term;
        // A requested type ("AI talk") should outrank two incidental title matches.
        if (category.some(exact)) score += 12;
        else if (title.some(matches)) score += 5;
        else if (category.some(matches) || keywords.some(matches)) score += 3;
        else if (description.some(matches)) score += 1;
        else return [];
      }
      return [{ item, score }];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
