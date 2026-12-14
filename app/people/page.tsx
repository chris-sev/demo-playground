import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "People & partners" };
export default function Page() {
  return <Catalog section="people" items={entries().filter((item) => item.kind === "city")} />;
}
