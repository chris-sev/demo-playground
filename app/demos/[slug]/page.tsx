import { notFound } from "next/navigation";
import { getDemo, getDemos, getPresentations } from "@/lib/content";
import { Detail, List, type Part } from "@/components/roadshow/detail";
import { Markdown } from "@/components/markdown";
import { TrackedLink } from "@/components/tracked-link";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { DemoWalkthrough } from "@/components/demo-walkthrough";
import { Gallery } from "@/components/roadshow/interactions";
import { Copy } from "@/components/roadshow/controls";
import { Icon } from "@/components/roadshow/icon";
type Props = PageProps<"/demos/[slug]">;
export const generateStaticParams = () => getDemos().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const item = getDemo((await params).slug);
  return { title: item?.title, description: item?.oneLiner };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = getDemo(slug);
  if (!item) notFound();
  const reqs = [...item.auth0Requirements, ...item.otherRequirements];
  const talks = getPresentations().filter((talk) => talk.seeAlso.includes(slug));
  const parts: Part[] = [{ heading: "How it works", body: <Markdown>{item.experience}</Markdown> }];
  if (reqs.length) parts.push({ heading: "What you need", body: <List values={reqs} /> });
  parts.push({
    heading: "Run the demo",
    body: (
      <>
        <Markdown>{item.setup}</Markdown>
        <TrackedLink href={item.repo} event="cta_readme">
          Read the repository guide
        </TrackedLink>
      </>
    ),
  });
  if (item.stack.length) parts.push({ heading: "Tech stack", body: <p>{item.stack.join(" · ")}</p> });
  if (item.talkTrack.length)
    parts.push({ heading: "Talking points", body: <List values={item.talkTrack} /> });
  parts.push({
    heading: "Architecture",
    body: <ArchitectureFigure slug={slug} repo={item.repo} architecturePath={item.architecture} />,
  });
  if (item.video)
    parts.push({ heading: "Video", body: <DemoWalkthrough title={item.title} video={item.video} /> });
  if (item.resources.length || item.relatedRepos.length)
    parts.push({
      heading: "Links and repositories",
      body: (
        <ul>
          {item.resources.map((r) => (
            <li key={r.url}>
              <TrackedLink href={r.url} event="cta_resource">
                {r.title}
              </TrackedLink>
            </li>
          ))}
          {item.relatedRepos.map((r) => (
            <li key={r.url}>
              <TrackedLink href={r.url} event="cta_related_repo">
                {r.label}
              </TrackedLink>
            </li>
          ))}
        </ul>
      ),
    });
  if (item.seenAt.length) parts.push({ heading: "Seen at", body: <List values={item.seenAt} /> });
  return (
    <Detail
      title={item.title}
      description={item.oneLiner}
      href={"/demos/" + slug}
      back={["/demos", "Demos"]}
      object="demos"
      facts={[
        [
          "clock",
          item.timeToStandUp &&
            (/workshop/i.test(item.timeToStandUp) ? item.timeToStandUp : "Setup · " + item.timeToStandUp),
        ],
        ["people", item.author.name],
      ]}
      parts={parts}
      related={[...item.seeAlso, ...talks.map((talk) => talk.slug)]}
      picture={item.screenshots.length ? <Gallery shots={item.screenshots} /> : undefined}
      actions={
        <>
          <TrackedLink href={item.repo} event="cta_repo" className="primary">
            View repository <Icon name="out" size={18} />
          </TrackedLink>
          <Copy
            metric="copy_setup"
            label="Copy setup"
            value={[item.title, item.repo, ...reqs, item.setup].join("\n")}
          />
        </>
      }
    />
  );
}
