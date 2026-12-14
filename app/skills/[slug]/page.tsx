import { notFound } from "next/navigation";
import { getSkill, getSkills } from "@/lib/content";
import { Detail } from "@/components/roadshow/detail";
import { Markdown } from "@/components/markdown";
import { TrackedLink } from "@/components/tracked-link";
import { List, Start, type Part } from "@/components/roadshow/detail";
import { Installer } from "@/components/roadshow/interactions";
import { Icon } from "@/components/roadshow/icon";
type Props = PageProps<"/skills/[slug]">;
export const generateStaticParams = () => getSkills().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const item = getSkill((await params).slug);
  return { title: item?.title, description: item?.oneLiner };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = getSkill(slug);
  if (!item) notFound();
  const parts: Part[] = [
    { heading: "Installation", body: <Installer install={item.install} /> },
    { heading: "About the skill", body: <Markdown>{item.synopsis}</Markdown> },
  ];
  if (item.whenToUse.length || item.stories.length)
    parts.push({
      heading: "When to use it",
      body: (
        <>
          {item.whenToUse.length > 0 && <List values={item.whenToUse} />}
          {item.stories.map((s) => (
            <div key={s.title}>
              <h3>{s.title}</h3>
              <Markdown>{s.body}</Markdown>
            </div>
          ))}
        </>
      ),
    });
  return (
    <Detail
      title={item.title}
      description={item.oneLiner}
      href={"/skills/" + slug}
      back={["/skills", "Skills"]}
      object="skills"
      facts={[["people", item.author.name]]}
      parts={parts}
      actions={
        <>
          <Start>Install skill</Start>
          <TrackedLink href={item.repo} event="cta_skill_repo">
            Repository <Icon name="out" size={16} />
          </TrackedLink>
        </>
      }
    />
  );
}
