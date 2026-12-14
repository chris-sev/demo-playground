import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "Skills" };
export default function Page() {
  return <Catalog section="skills" items={entries().filter((item) => item.kind === "skill")} />;
}
