import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { getCatalogItems, getPlaybook, getPlaybooks } from "@/lib/content";
import { inlineLink } from "@/lib/ui";

export function generateStaticParams() {
  return getPlaybooks().map((playbook) => ({ slug: playbook.slug }));
}

type PlaybookParams = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PlaybookParams) {
  const { slug } = await params;
  const playbook = getPlaybook(slug);
  if (!playbook) return {};
  return { title: `${playbook.title} playbook`, description: playbook.oneLiner };
}

export default async function PlaybookPage({ params }: PlaybookParams) {
  const { slug } = await params;
  const playbook = getPlaybook(slug);
  if (!playbook) notFound();

  const catalogItems = getCatalogItems();
  const related = playbook.seeAlso
    .map((relatedSlug) => catalogItems.find((item) => item.slug === relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const facts = [
    { label: "Size", value: playbook.size === "Other" ? "" : playbook.size },
    { label: "People", value: playbook.headcount },
    { label: "Length", value: playbook.length },
    { label: "Cadence", value: playbook.cadence },
    { label: "Lead time", value: playbook.leadTime },
    { label: "Audience", value: playbook.audience },
  ].filter((fact) => fact.value);

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <p className="eyebrow">
        <Link href="/playbooks" className="hover:text-ink">
          Event playbook
        </Link>
      </p>
      <h1 className="h1 mt-4">{playbook.title}</h1>
      <p className="mt-5 text-lg leading-8 text-ink-muted">{playbook.oneLiner}</p>
      {playbook.draft ? (
        <p className="mt-3 text-[15px] text-ink-faint">Draft: not shown on the live site yet.</p>
      ) : null}
      <p className="mt-6 text-[15px] text-ink-faint">Maintained by Auth0 Developer Relations</p>

      {facts.length > 0 ? (
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 rounded-[12px] border border-line bg-bg-card p-5 sm:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-[13px] text-ink-faint">{fact.label}</dt>
              <dd className="mt-1 text-[15px] text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {playbook.goal ? (
        <p className="mt-6 text-[15px] leading-6 text-ink-muted">
          <span className="text-ink">Goal:</span> {playbook.goal}
        </p>
      ) : null}

      <div className="mt-16">
        <Markdown>{playbook.body}</Markdown>
      </div>

      {related.length > 0 ? (
        <section className="mt-20 border-t border-line pt-10">
          <h2 className="h2">See also</h2>
          <ul className="mt-5 space-y-2.5 text-[15px]">
            {related.map((item) => (
              <li key={`${item.kind}-${item.slug}`}>
                <Link href={item.href} className={inlineLink}>
                  {item.title}
                </Link>
                <span className="text-ink-faint">: {item.oneLiner}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
