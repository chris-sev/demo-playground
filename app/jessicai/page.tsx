import { Planner } from "./planner";
import type { Resources } from "./resources";
import { entries } from "@/lib/roadshow";
import { formats } from "@/lib/advice";
import { getCities } from "@/lib/directory";
import { formatInfo } from "@/lib/formats";

export const metadata = { title: "JessicAI · Event planner" };
export default function Page() {
  const options = formats();
  const links: Resources = {
    "/saved": { title: "Saved", model: "playbooks" },
    "/submit": { title: "Submit a resource", model: "playbooks" },
    "/learn": { title: "Learn DevRel", model: "learn" },
  };
  for (const model of ["presentations", "people", "demos", "skills", "playbooks", "resources"]) {
    links["/" + model] = {
      title: model === "people" ? "People & partners" : model[0].toUpperCase() + model.slice(1),
      model: model === "resources" ? "playbooks" : model,
    };
  }
  for (const item of entries()) {
    links[item.href] = {
      title: item.title + (item.kind === "playbook" ? " playbook" : ""),
      sample: item.sample,
      model: item.href.split("/")[1],
    };
  }
  for (const f of options) {
    links["/formats/" + f.slug] = {
      title: f.title + " options",
      model: formatInfo(f.slug) ? f.slug : "playbooks",
    };
  }
  return <Planner formats={options} links={links} cities={getCities().map((city) => city.city)} />;
}
