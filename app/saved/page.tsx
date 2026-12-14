import { Catalog } from "@/components/roadshow/catalog";
import { entries } from "@/lib/roadshow";
export const metadata = { title: "Saved" };
export default function Page() {
  return <Catalog section="saved" items={entries()} />;
}
