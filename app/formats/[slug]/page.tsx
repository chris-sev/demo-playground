import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlaybook, getPlaybooks } from "@/lib/content";
import { programs, formatInfo } from "@/lib/formats";
import { entries } from "@/lib/roadshow";
import { Rows } from "@/components/roadshow/catalog";
import { Icon } from "@/components/roadshow/icon";
import { ObjectView } from "@/components/roadshow/motion";
import { Copy, Favorite } from "@/components/roadshow/controls";
export const generateStaticParams = () => getPlaybooks().map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: PageProps<"/formats/[slug]">) {
  const p = getPlaybook((await params).slug);
  return { title: p?.title, description: p?.oneLiner };
}
export default async function Format({ params }: PageProps<"/formats/[slug]">) {
  const { slug } = await params;
  const p = getPlaybook(slug);
  if (!p) notFound();
  const info = formatInfo(slug);
  const plans = programs[slug];
  const demos = entries().filter((i) => i.kind === "demo" && p.seeAlso.includes(i.slug));
  return (
    <>
      <section className="format-head">
        <div>
          <Link className="back" href="/playbooks">
            <Icon name="back" size={17} /> Event formats
          </Link>
          <h1>{p.title}</h1>
          <p className="format-purpose">{p.oneLiner}</p>
          <div className="facts">
            <span>
              <Icon name="people" size={18} />
              {info?.[1] || p.headcount}
            </span>
            <span>
              <Icon name="clock" size={18} />
              {info?.[2] || p.length}
            </span>
            <span>
              <Icon name="playbooks" size={18} />
              {info?.[3] || p.leadTime} prep
            </span>
          </div>
          <div className="actions">
            <Link className="primary" href={"/playbooks/" + slug}>
              Read playbook <Icon name="arrow" size={17} />
            </Link>
            <Favorite slug={"/playbooks/" + slug} title={p.title} full />
          </div>
        </div>
        <ObjectView name={info ? slug : "playbooks"} />
      </section>
      {plans && (
        <section className="plans">
          <div className="section-title">
            <h2>Events you can run</h2>
          </div>
          {plans.map(([title, meta, plan]) => (
            <details key={title}>
              <summary>
                <h3>{title}</h3>
                <span>{meta}</span>
                <Icon name="down" />
              </summary>
              <p>{plan}</p>
              <Copy
                metric="copy_agenda"
                label={plan.includes("\n") ? "Copy agenda" : "Copy outline"}
                value={title + "\n" + plan}
              />
            </details>
          ))}
        </section>
      )}
      {demos.length > 0 && (
        <>
          <div className="section-title">
            <h2>{slug === "workshop" ? "Workshops you can run" : "Demos and workshops"}</h2>
          </div>
          <Rows items={demos} />
        </>
      )}
      <div className="host-links">
        <Link href="/presentations">
          Browse talks <Icon name="arrow" size={17} />
        </Link>
        <Link href="/people">
          Find hosts and partners <Icon name="arrow" size={17} />
        </Link>
      </div>
    </>
  );
}
