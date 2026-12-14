import { notFound } from "next/navigation";
import { Detail, Start } from "@/components/roadshow/detail";
import { Copy } from "@/components/roadshow/controls";
import { getCities } from "@/lib/directory";
export const generateStaticParams = () => getCities().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: PageProps<"/people/[slug]">) {
  const { slug } = await params;
  return { title: getCities().find((c) => c.slug === slug)?.city };
}
export default async function City({ params }: PageProps<"/people/[slug]">) {
  const { slug } = await params;
  const c = getCities().find((item) => item.slug === slug);
  if (!c) notFound();
  const invite =
    "Hi [name], we’re organizing [event] in " +
    c.city +
    " on [date] for [audience]. Would you be available to help as [role]? We’d need [time commitment]. I can share the agenda and walk through it with you.";
  return (
    <Detail
      title={c.city}
      description={[c.host, c.speaker, c.partner].join(" · ")}
      href={"/people/" + slug}
      back={["/people", "People & partners"]}
      object="people"
      note={c.sample ? "Sample roles · Directory pending" : undefined}
      actions={<Start>Explore roles</Start>}
      related={["dev-night", "workshop"]}
      parts={[
        {
          heading: "Okta team",
          body: (
            <>
              <p>
                <strong>{c.host}</strong> · Welcome the room and coordinate introductions.
              </p>
              <p>
                <strong>{c.speaker}</strong> · Lead a technical discussion and answer questions.
              </p>
              {c.directoryUrl && (
                <a href={c.directoryUrl} rel="noreferrer" target="_blank">
                  Open staff directory
                </a>
              )}
            </>
          ),
        },
        {
          heading: "Local partners",
          body: (
            <>
              <p>
                <strong>{c.partner}</strong> · Discuss space, equipment and ways to reach local developers.
              </p>
              {c.partnersUrl && (
                <a href={c.partnersUrl} rel="noreferrer" target="_blank">
                  Open partner directory
                </a>
              )}
            </>
          ),
        },
        {
          heading: "Prepare your invitation",
          body: (
            <div className="invite">
              <p>{invite}</p>
              <Copy metric="copy_invitation" label="Copy invitation" value={invite} />
            </div>
          ),
        },
      ]}
    />
  );
}
