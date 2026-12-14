import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "Resources" };
export default function Page() {
  return <Catalog section="resources" items={entries()} />;
}
