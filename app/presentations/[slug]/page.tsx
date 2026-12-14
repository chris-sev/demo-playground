import { notFound } from "next/navigation";
import { getPresentation, getPresentations, getDemos } from "@/lib/content";
import Link from "next/link";
import { Detail, parts, List } from "@/components/roadshow/detail";
import { Fragment } from "react";
import { Rehearse } from "@/components/roadshow/interactions";
import { Icon } from "@/components/roadshow/icon";
import { TrackedLink } from "@/components/tracked-link";
type Props = PageProps<"/presentations/[slug]">;
export const generateStaticParams = () => getPresentations().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const item = getPresentation((await params).slug);
  return { title: item?.title, description: item?.oneLiner };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = getPresentation(slug);
  if (!item) notFound();
  const notes = parts(item.talkTrack, "Talk track");
  const demos = getDemos();
  const demo = item.seeAlso.map((ref) => demos.find((d) => d.slug === ref)).find(Boolean);
  const deck =
    !item.sample &&
    item.slidesUrl.startsWith("https://docs.google.com/presentation/d/") &&
    !item.slidesUrl.includes("REPLACE_ME");
  return (
    <Detail
      title={item.title}
      description={item.oneLiner}
      href={"/presentations/" + slug}
      back={["/presentations", "Presentations"]}
      object="presentations"
      note={
        item.sample
          ? "Sample talk outline · No slide deck"
          : item.draft
            ? "Draft talk"
            : "Staff deck · Work sign-in required"
      }
      facts={
        item.sample
          ? []
          : [
              ["clock", item.timeToComplete],
              ["people", item.author.name],
            ]
      }
      parts={
        item.seenAt.length ? [...notes, { heading: "Seen at", body: <List values={item.seenAt} /> }] : notes
      }
      related={item.seeAlso}
      supplement={
        demo && (
          <div className="demo-link">
            <Link href={"/demos/" + demo.slug}>
              Set up {demo.title} <Icon name="arrow" size={16} />
            </Link>
            {demo.timeToStandUp && <span>{demo.timeToStandUp}</span>}
          </div>
        )
      }
      actions={
        <>
          {deck && (
            <TrackedLink href={item.slidesUrl} event="cta_slides" data={{ slug }}>
              Open staff deck <Icon name="out" size={16} />
            </TrackedLink>
          )}
          {notes.length > 0 && (
            <Rehearse
              slides={notes.map(({ heading, body }) => (
                <Fragment key={heading}>
                  <h2>{heading}</h2>
                  {body}
                </Fragment>
              ))}
            />
          )}
        </>
      }
    />
  );
}
