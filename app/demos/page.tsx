import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "Demos" };
export default function Page() {
  return <Catalog section="demos" items={entries().filter((item) => item.kind === "demo")} />;
}
