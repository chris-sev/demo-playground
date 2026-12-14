import cities from "@/content/people/cities.json";
export type City = {
  slug: string;
  city: string;
  host: string;
  speaker: string;
  partner: string;
  sample: boolean;
  directoryUrl?: string;
  partnersUrl?: string;
};
const entries: City[] = cities;
export function getCities() {
  for (const item of entries) {
    for (const href of [item.directoryUrl, item.partnersUrl]) {
      if (!href) continue;
      const url = new URL(href);
      if (url.protocol !== "https:" || url.username || url.password)
        throw new Error("Invalid directory URL for " + item.slug);
    }
  }
  return entries.some((c) => !c.sample) ? entries.filter((c) => !c.sample) : entries;
}
