import { notFound } from "next/navigation";
import { getPlaybook, getPlaybooks } from "@/lib/content";
import { Detail, parts, Start } from "@/components/roadshow/detail";
import { formatTitle, formatInfo } from "@/lib/formats";
type Props = PageProps<"/playbooks/[slug]">;
export const generateStaticParams = () => getPlaybooks().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const item = getPlaybook((await params).slug);
  return { title: item?.title, description: item?.oneLiner };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = getPlaybook(slug);
  if (!item) notFound();
  return (
    <Detail
      title={item.title}
      description={item.oneLiner}
      href={"/playbooks/" + slug}
      back={["/formats/" + slug, formatTitle(slug, item.title) + " event options"]}
      object={formatInfo(slug) ? slug : "playbooks"}
      facts={[
        ["people", item.headcount],
        ["clock", item.length],
        ["playbooks", "Lead time · " + item.leadTime],
      ]}
      note={item.draft ? "Draft playbook" : undefined}
      actions={<Start>Read playbook</Start>}
      parts={parts(item.body, "Overview", slug)}
      checklist={/^- \[[ xX]\]/m.test(item.body) ? slug : undefined}
      related={item.seeAlso}
    />
  );
}
