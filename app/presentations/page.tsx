import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "Presentations" };
export default function Page() {
  return <Catalog section="presentations" items={entries().filter((item) => item.kind === "presentation")} />;
}
