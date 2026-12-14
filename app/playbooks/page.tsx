import type { Metadata } from "next";
import Link from "next/link";
import { CatalogPage } from "@/components/catalog-page";
import { getCatalogItems, getPlaybooks } from "@/lib/content";

export const metadata: Metadata = {
  title: "Playbooks",
  description:
    "Step-by-step guides for running an Auth0 developer event, from a monthly Dev Night to a 300-person Camp AI.",
};

const SIZE_LABELS = { S: "Small", M: "Medium", L: "Large", XL: "Flagship", Other: "Other formats" } as const;

export default function PlaybooksPage() {
  const playbooks = getPlaybooks();
  const items = getCatalogItems().filter((item) => item.kind === "playbook");
  const ladder = playbooks.filter((playbook) => playbook.size !== "Other");

  return (
    <main id="main" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <p className="eyebrow">Playbooks</p>
      <h1 className="h1 mt-4">Run the event yourself</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-ink-muted">
        Each playbook covers the format, timeline, roles, checklists, and what to report back, so
        you can run it without DevRel in the room.
      </p>

      {ladder.length > 0 ? (
        <section className="mt-12" aria-labelledby="sizes">
          <h2 id="sizes" className="text-[15px] font-medium text-ink">
            Pick a size
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ladder.map((playbook) => (
              <li key={playbook.slug}>
                <Link
                  href={`/playbooks/${playbook.slug}`}
                  className="flex h-full min-h-11 flex-col rounded-[12px] border border-line bg-bg-card p-4 transition-colors duration-200 hover:border-line-strong"
                >
                  <span className="text-[13px] text-accent-ink">
                    {playbook.size} · {SIZE_LABELS[playbook.size]}
                  </span>
                  <span className="mt-1 text-[17px] font-medium text-ink">{playbook.title}</span>
                  <span className="mt-1 text-[13px] text-ink-faint">
                    {[playbook.headcount, playbook.cadence].filter(Boolean).join(" · ")}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="mt-14">
        <CatalogPage items={items} />
      </div>
    </main>
  );
}
