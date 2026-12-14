import { CatalogPage } from "@/components/catalog-page";
import { Toolbox } from "@/components/toolbox";
import { getCatalogItems } from "@/lib/content";
import { btnPrimary } from "@/lib/ui";

export default function Home() {
  return (
    <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
      <section className="flex flex-col items-center overflow-x-clip pt-4 text-center">
        <Toolbox />
        <p className="mt-2 max-w-xl text-lg leading-8 text-ink-muted">
          Demos, skills, and presentations you can clone, deploy, and take to your next event.
        </p>
        <a href="#kit" className={`${btnPrimary} mt-6`}>
          Open the kit
        </a>
      </section>
      <div id="kit" className="mt-24 scroll-mt-24">
        <CatalogPage items={getCatalogItems()} />
      </div>
    </main>
  );
}
