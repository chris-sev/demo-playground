import { getCatalogItems, getPlaybooks } from "./content";
import { getCities } from "./directory";
import { formatInfo, formatTitle } from "./formats";
import type { CatalogItem } from "./types";
export type Entry = Omit<CatalogItem, "kind"> & { kind: CatalogItem["kind"] | "city" };
export function entries(): Entry[] {
  const cities = getCities().map((c): Entry => ({
    kind: "city",
    slug: c.slug,
    title: c.city,
    href: "/people/" + c.slug,
    topics: [],
    oneLiner: [c.host, c.speaker, c.partner].join(" · "),
    sample: c.sample,
    timeToStandUp: c.sample ? "Example roles" : "City guide",
  }));
  const order = [
    "party-animals",
    "dev-night",
    "google-token-vault",
    "workshop",
    "auth0-agent-skills",
    "phaser-tag-game",
  ];
  const rank = (i: Entry) => (order.includes(i.slug) ? order.indexOf(i.slug) : order.length);
  return [...getCatalogItems(), ...cities].sort((a, b) => rank(a) - rank(b));
}
export function events() {
  return getPlaybooks().map((p) => {
    const info = formatInfo(p.slug);
    return {
      slug: p.slug,
      title: formatTitle(p.slug, p.title),
      size: info?.[1] || p.headcount,
      duration: info?.[2] || p.length,
      art: info ? p.slug : "playbooks",
    };
  });
}
